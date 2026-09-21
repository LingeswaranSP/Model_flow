from typing import List, Dict, Tuple, Optional
from backend.app.schemas.routing import TaskAnalysis, CandidateEvaluation
from backend.app.models.model_registry import ModelRecord
from backend.app.providers.registry import provider_registry


class RoutingEngine:
    """
    Intelligent explainable routing engine.
    Calculates multi-objective scores for all candidate models based on task requirements
    and provider availability.
    """

    def compute_weights(self, analysis: TaskAnalysis) -> Dict[str, float]:
        """
        Dynamically adjusts objective weights based on task complexity.
        """
        if analysis.complexity == "low":
            # Simple tasks prioritize speed and cost efficiency
            return {
                "quality": 0.15,
                "speed": 0.40,
                "cost": 0.35,
                "capability": 0.10,
            }
        elif analysis.complexity == "medium":
            # Medium tasks balance quality and speed
            return {
                "quality": 0.35,
                "speed": 0.25,
                "cost": 0.20,
                "capability": 0.20,
            }
        else:
            # High complexity demands peak quality and specialized capability
            return {
                "quality": 0.45,
                "speed": 0.10,
                "cost": 0.10,
                "capability": 0.35,
            }

    def evaluate_capability(
        self,
        model_caps: List[str],
        required_caps: List[str]
    ) -> float:
        """
        Calculates capability alignment score between model and task requirements.
        """
        if not required_caps:
            return 1.0

        model_cap_set = set(c.lower() for c in model_caps)
        required_cap_set = set(c.lower() for c in required_caps)

        # Check if any critical domain capability is missing (excluding 'general')
        domain_caps = required_cap_set - {"general"}
        if domain_caps:
            matched_domains = domain_caps.intersection(model_cap_set)
            if not matched_domains:
                # Critical domain missing (e.g. coding model needed but model lacks coding)
                return 0.30

        # General overlap ratio
        intersection = required_cap_set.intersection(model_cap_set)
        return round(len(intersection) / len(required_cap_set), 2)

    def route(
        self,
        analysis: TaskAnalysis,
        available_models: List[ModelRecord],
        force_provider: Optional[str] = None
    ) -> Tuple[ModelRecord, List[CandidateEvaluation], str]:
        """
        Evaluates candidate models and selects the optimal one.
        Returns: (winning_model, candidate_evaluations, explainable_reason)
        """
        weights = self.compute_weights(analysis)
        evaluations: List[CandidateEvaluation] = []
        candidate_scores: List[Tuple[float, ModelRecord, CandidateEvaluation]] = []

        providers = provider_registry.get_all_providers()

        for model in available_models:
            provider_inst = providers.get(model.provider)
            is_configured = provider_inst.is_configured() if provider_inst else False
            status = provider_inst.get_status() if provider_inst else "Unavailable"

            # Check availability
            is_available = True
            availability_reason = "Available"

            if force_provider and model.provider.lower() != force_provider.lower():
                is_available = False
                availability_reason = f"Filtered out (forced provider: {force_provider})"
            elif not is_configured and model.provider != "mock":
                is_available = False
                availability_reason = f"Provider key ({model.provider.upper()}_API_KEY) not configured in .env"
            elif status == "Rate Limited":
                is_available = False
                availability_reason = "Provider temporarily rate-limited (cooloff active)"
            elif not model.is_active:
                is_available = False
                availability_reason = "Model marked inactive in registry"

            # Calculate capability alignment
            cap_score = self.evaluate_capability(model.capabilities, analysis.required_capabilities)

            # Compute weighted multi-objective score [0.0 - 1.0]
            total_score = (
                weights["quality"] * model.quality_score
                + weights["speed"] * model.speed_score
                + weights["cost"] * model.cost_score
                + weights["capability"] * cap_score
            )
            total_score = round(max(0.0, min(1.0, total_score)), 4)

            eval_item = CandidateEvaluation(
                model_id=model.id,
                model_name=model.name,
                provider=model.provider,
                total_score=total_score,
                quality_score=model.quality_score,
                speed_score=model.speed_score,
                cost_score=model.cost_score,
                capability_score=cap_score,
                score_type=model.score_type or "Prototype benchmark",
                is_available=is_available,
                availability_reason=availability_reason,
                selected=False,
                notes=f"Cap match: {int(cap_score*100)}%, Quality: {int(model.quality_score*100)}%, Speed: {int(model.speed_score*100)}%"
            )

            evaluations.append(eval_item)
            candidate_scores.append((total_score, model, eval_item))

        # Sort evaluations by score descending
        candidate_scores.sort(key=lambda x: x[0], reverse=True)

        # Select the highest-scoring AVAILABLE candidate
        selected_model: Optional[ModelRecord] = None
        for score, model, eval_item in candidate_scores:
            if eval_item.is_available:
                selected_model = model
                eval_item.selected = True
                break

        # Fallback to mock model if none available
        if not selected_model:
            # Pick best mock model
            for score, model, eval_item in candidate_scores:
                if model.provider == "mock":
                    selected_model = model
                    eval_item.selected = True
                    eval_item.is_available = True
                    eval_item.availability_reason = "Fallback mock selected (all API keys missing)"
                    break

        if not selected_model and available_models:
            selected_model = available_models[0]

        # Generate explainable decision reason
        reason = self._generate_reason(selected_model, analysis, weights)

        # Sort final evaluations by total score
        evaluations.sort(key=lambda e: (e.selected, e.total_score), reverse=True)

        return selected_model, evaluations, reason

    def _generate_reason(
        self,
        model: Optional[ModelRecord],
        analysis: TaskAnalysis,
        weights: Dict[str, float]
    ) -> str:
        if not model:
            return "No suitable model could be found."

        complexity_str = analysis.complexity.lower()
        task_str = analysis.task_type.replace('_', ' ')

        if complexity_str == "low":
            return (
                f"Selected {model.name} because the task is low-complexity {task_str}. "
                f"The router prioritized speed ({int(weights['speed']*100)}%) and cost-efficiency ({int(weights['cost']*100)}%) "
                f"to deliver the fastest response without over-provisioning."
            )
        elif complexity_str == "medium":
            return (
                f"Selected {model.name} because the task is medium-complexity {task_str}. "
                f"The router balanced capability ({int(weights['capability']*100)}%) and quality ({int(weights['quality']*100)}%) "
                f"with strong expected latency, providing the optimal task-specific tradeoff."
            )
        else:
            return (
                f"Selected {model.name} because the task is high-complexity {task_str}. "
                f"The router prioritized high quality ({int(weights['quality']*100)}%) and specialized capability ({int(weights['capability']*100)}%) "
                f"to guarantee thorough, reliable reasoning and depth."
            )


routing_engine = RoutingEngine()
