import logging
import uuid
from datetime import datetime
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from backend.app.schemas.routing import RouteRequest, RouteResponse, TaskAnalysis, CandidateEvaluation
from backend.app.models.model_registry import ModelRecord
from backend.app.models.routing_request import RoutingRequestRecord
from backend.app.models.conversation import ConversationRecord
from backend.app.services.task_analyzer import task_analyzer
from backend.app.services.routing_engine import routing_engine
from backend.app.providers.registry import provider_registry
from backend.app.providers.base import ProviderResponse
from backend.app.utils.cost_calculator import calculate_cost_metrics, calculate_token_usage

logger = logging.getLogger(__name__)


class RoutingOrchestrator:
    """
    Coordinates the full end-to-end routing flow:
    Task Analysis -> Routing Engine -> Provider Execution with Automatic Fallback -> Cost & Metrics -> DB Persistence.
    """

    async def get_active_models(self, db: AsyncSession) -> List[ModelRecord]:
        result = await db.execute(
            select(ModelRecord).where(ModelRecord.is_active == True)
        )
        models = result.scalars().all()
        return list(models)

    async def execute_request(
        self,
        request_in: RouteRequest,
        db: AsyncSession,
        user_id: Optional[str] = None,
    ) -> RouteResponse:
        # 0. Resolve Conversation Session & Multi-turn Context
        conversation_id = request_in.conversation_id
        chat_context_messages = []

        if conversation_id:
            conv_res = await db.execute(
                select(ConversationRecord).where(ConversationRecord.id == conversation_id)
            )
            conv_record = conv_res.scalar_one_or_none()
            if conv_record:
                conv_record.updated_at = datetime.utcnow()
                # Load prior turns for conversational context (last 6 turns for prompt window)
                turns_res = await db.execute(
                    select(RoutingRequestRecord)
                    .where(RoutingRequestRecord.conversation_id == conversation_id)
                    .order_by(RoutingRequestRecord.created_at.asc())
                )
                prior_turns = turns_res.scalars().all()
                for pt in prior_turns[-6:]:
                    if pt.prompt:
                        chat_context_messages.append({"role": "user", "content": pt.prompt})
                    if pt.response:
                        chat_context_messages.append({"role": "assistant", "content": pt.response})
            else:
                conv_title = request_in.prompt[:60].strip() or "New Chat"
                conv_record = ConversationRecord(
                    id=conversation_id,
                    user_id=user_id,
                    title=conv_title,
                    created_at=datetime.utcnow(),
                    updated_at=datetime.utcnow()
                )
                db.add(conv_record)
        else:
            conversation_id = str(uuid.uuid4())
            conv_title = request_in.prompt[:60].strip() or "New Chat"
            conv_record = ConversationRecord(
                id=conversation_id,
                user_id=user_id,
                title=conv_title,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            db.add(conv_record)

        chat_context_messages.append({"role": "user", "content": request_in.prompt})

        # 1. Analyze Task
        analysis: TaskAnalysis = task_analyzer.analyze(request_in.prompt)

        # 2. Fetch Active Models from DB
        models = await self.get_active_models(db)
        if not models:
            # Seed fallback in-memory models if DB is empty
            from backend.app.core.seed import get_initial_models
            models = get_initial_models()

        # 3. Route to optimal model
        selected_model, candidate_evals, decision_reason = routing_engine.route(
            analysis=analysis,
            available_models=models,
            force_provider=request_in.force_provider
        )

        primary_model = selected_model
        primary_provider_name = selected_model.provider

        # 4. Attempt Execution with Fallback Chain
        actual_provider_name = primary_provider_name
        actual_model_name = selected_model.model_name
        fallback_used = False
        fallback_reason = None
        provider_resp: Optional[ProviderResponse] = None

        # Build execution order: 1) Primary candidate, 2) Other available candidates, 3) Mock fallback
        execution_queue = [selected_model]
        for eval_item in candidate_evals:
            if eval_item.is_available and eval_item.model_id != selected_model.id:
                # Find matching model record
                other_model = next((m for m in models if m.id == eval_item.model_id), None)
                if other_model and other_model.provider != selected_model.provider:
                    execution_queue.append(other_model)

        # Ensure a mock model is at the very end of fallback queue
        has_mock_in_queue = any(m.provider == "mock" for m in execution_queue)
        if not has_mock_in_queue:
            mock_model = next((m for m in models if m.provider == "mock"), None)
            if mock_model:
                execution_queue.append(mock_model)

        last_error = None
        for idx, model_to_try in enumerate(execution_queue):
            provider_inst = provider_registry.get_provider(model_to_try.provider)
            should_simulate_fail = (
                request_in.simulate_failure and idx == 0
            )

            try:
                logger.info(f"Attempting execution with provider={model_to_try.provider}, model={model_to_try.model_name}")
                provider_resp = await provider_inst.generate(
                    prompt=request_in.prompt,
                    model=model_to_try.model_name,
                    simulate_failure=should_simulate_fail,
                    messages=chat_context_messages
                )
                actual_provider_name = model_to_try.provider
                actual_model_name = provider_resp.model if provider_resp and provider_resp.model else model_to_try.model_name
                break  # Successful execution!
            except Exception as exc:
                last_error = str(exc)
                logger.warning(f"Provider {model_to_try.provider} failed: {last_error}. Moving to fallback.")
                fallback_used = True
                if not fallback_reason:
                    fallback_reason = f"Primary provider ({primary_provider_name}) failed: {last_error}."

        # If all failed, ensure safe return using Mock
        if not provider_resp:
            logger.error("All providers failed. Executing ultimate mock fallback.")
            mock_provider = provider_registry.get_provider("mock")
            provider_resp = await mock_provider.generate(
                prompt=request_in.prompt,
                model="mock-balanced-1",
                simulate_failure=False,
                messages=chat_context_messages
            )
            fallback_used = True
            actual_provider_name = "mock"
            actual_model_name = "mock-balanced-1"
            fallback_reason = f"All active providers failed ({last_error}). Safely routed to MockProvider."

        # 5. Token and Cost Metrics
        input_tokens = provider_resp.input_tokens
        output_tokens = provider_resp.output_tokens
        if input_tokens == 0 or output_tokens == 0:
            in_calc, out_calc = calculate_token_usage(request_in.prompt, provider_resp.text)
            input_tokens = input_tokens or in_calc
            output_tokens = output_tokens or out_calc

        cost_metrics = calculate_cost_metrics(
            provider=actual_provider_name,
            model=actual_model_name,
            input_tokens=input_tokens,
            output_tokens=output_tokens
        )

        request_id = str(uuid.uuid4())
        created_at = datetime.utcnow()

        # 6. Persist to Database
        db_record = RoutingRequestRecord(
            id=request_id,
            conversation_id=conversation_id,
            user_id=user_id,
            prompt=request_in.prompt,
            response=provider_resp.text,
            task_type=analysis.task_type,
            complexity=analysis.complexity,
            complexity_score=analysis.complexity_score,
            selected_model=primary_model.name,
            selected_provider=primary_provider_name,
            fallback_used=fallback_used,
            fallback_reason=fallback_reason,
            actual_provider=actual_provider_name,
            actual_model=actual_model_name,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            provider_cost=cost_metrics["provider_cost"],
            estimated_cost=cost_metrics["estimated_standard_cost"],
            latency_ms=provider_resp.latency_ms,
            latency_is_simulated=provider_resp.is_simulated,
            status="fallback" if fallback_used else "success",
            decision_reason=decision_reason,
            candidate_evaluations=[e.model_dump() for e in candidate_evals],
            created_at=created_at
        )

        db.add(db_record)
        await db.commit()
        await db.refresh(db_record)

        # 7. Construct Response
        return RouteResponse(
            request_id=request_id,
            conversation_id=conversation_id,
            prompt=request_in.prompt,
            response=provider_resp.text,
            task_analysis=analysis,
            selected_model=primary_model.name,
            selected_provider=primary_provider_name,
            fallback_used=fallback_used,
            fallback_reason=fallback_reason,
            actual_provider=actual_provider_name,
            actual_model=actual_model_name,
            provider_cost=cost_metrics["provider_cost"],
            provider_cost_label=cost_metrics["provider_cost_label"],
            estimated_standard_cost=cost_metrics["estimated_standard_cost"],
            cost_savings=cost_metrics["cost_savings"],
            latency_ms=provider_resp.latency_ms,
            latency_is_simulated=provider_resp.is_simulated,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            decision_reason=decision_reason,
            candidate_evaluations=candidate_evals,
            status="fallback" if fallback_used else "success",
            created_at=created_at
        )


orchestrator = RoutingOrchestrator()
