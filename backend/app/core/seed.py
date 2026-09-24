import logging
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.models.model_registry import ModelRecord

logger = logging.getLogger(__name__)


def get_initial_models() -> List[ModelRecord]:
    """
    Returns curated initial free-tier models across Mock, Groq, Gemini, and OpenRouter.
    Scores are explicitly categorized as 'Prototype benchmark'.
    """
    return [
        # --- Mock Provider Models (Always Available) ---
        ModelRecord(
            id="mock-fast-1",
            name="Mock LPU Fast (Simulated)",
            provider="mock",
            model_name="mock-fast-1",
            quality_score=0.72,
            speed_score=0.98,
            cost_score=1.0,
            capabilities=["general", "classification"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Ultra-fast simulated model for low-complexity questions and rapid responses."
        ),
        ModelRecord(
            id="mock-balanced-1",
            name="Mock Balanced (Simulated)",
            provider="mock",
            model_name="mock-balanced-1",
            quality_score=0.86,
            speed_score=0.88,
            cost_score=1.0,
            capabilities=["general", "coding", "summarization"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Balanced general-purpose simulated model for coding and summarization."
        ),
        ModelRecord(
            id="mock-expert-1",
            name="Mock DeepReasoner (Simulated)",
            provider="mock",
            model_name="mock-expert-1",
            quality_score=0.96,
            speed_score=0.68,
            cost_score=1.0,
            capabilities=["general", "coding", "reasoning", "data_analysis", "creative_writing"],
            is_active=True,
            score_type="Prototype benchmark",
            description="High-reasoning simulated model for complex analytical breakdowns and algorithms."
        ),

        # --- Groq Cloud Free Tier ---
        ModelRecord(
            id="groq-llama-3.1-8b",
            name="Groq Llama 3.1 8B Instant (Free Tier)",
            provider="groq",
            model_name="llama-3.1-8b-instant",
            quality_score=0.82,
            speed_score=0.99,
            cost_score=1.0,
            capabilities=["general", "classification", "summarization", "coding"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Ultra-fast 8B model powered by Groq LPUs. Free tier access on Groq Cloud."
        ),
        ModelRecord(
            id="groq-llama-3.3-70b",
            name="Groq Llama 3.3 70B Versatile (Free Tier)",
            provider="groq",
            model_name="llama-3.3-70b-versatile",
            quality_score=0.93,
            speed_score=0.88,
            cost_score=1.0,
            capabilities=["general", "coding", "reasoning", "data_analysis", "creative_writing"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Flagship open-weights 70B model with high reasoning capability on Groq."
        ),
        ModelRecord(
            id="groq-gemma-2-9b",
            name="Groq Gemma 2 9B IT (Free Tier)",
            provider="groq",
            model_name="gemma2-9b-it",
            quality_score=0.84,
            speed_score=0.95,
            cost_score=1.0,
            capabilities=["general", "coding", "summarization", "translation"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Google Gemma 2 9B instruction-tuned on Groq LPUs."
        ),

        # --- Google Gemini Free Tier ---
        ModelRecord(
            id="gemini-1.5-flash",
            name="Gemini 1.5 Flash (Free Tier)",
            provider="gemini",
            model_name="gemini-1.5-flash",
            quality_score=0.89,
            speed_score=0.92,
            cost_score=1.0,
            capabilities=["general", "coding", "summarization", "translation", "data_analysis"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Multimodal fast-inference model from Google with a 1M token context window."
        ),
        ModelRecord(
            id="gemini-2.0-flash",
            name="Gemini 2.0 Flash (Free Tier)",
            provider="gemini",
            model_name="gemini-2.0-flash",
            quality_score=0.94,
            speed_score=0.93,
            cost_score=1.0,
            capabilities=["general", "coding", "reasoning", "data_analysis", "creative_writing"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Next-generation Gemini Flash with high reasoning speed and coding benchmark scores."
        ),
        ModelRecord(
            id="gemini-1.5-flash-8b",
            name="Gemini 1.5 Flash-8B (Free Tier)",
            provider="gemini",
            model_name="gemini-1.5-flash-8b",
            quality_score=0.79,
            speed_score=0.97,
            cost_score=1.0,
            capabilities=["general", "classification", "summarization"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Ultra-lightweight Gemini model built for high-frequency low-complexity queries."
        ),

        # --- OpenRouter Free Tier ---
        ModelRecord(
            id="openrouter-llama-3.2-3b",
            name="OpenRouter Llama 3.2 3B (Free Tier)",
            provider="openrouter",
            model_name="meta-llama/llama-3.2-3b-instruct:free",
            quality_score=0.77,
            speed_score=0.90,
            cost_score=1.0,
            capabilities=["general", "classification", "summarization"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Lightweight edge-optimized Llama model served free on OpenRouter."
        ),
        ModelRecord(
            id="openrouter-qwen-2.5-coder-32b",
            name="OpenRouter Qwen 2.5 Coder 32B (Free Tier)",
            provider="openrouter",
            model_name="qwen/qwen-2.5-coder-32b-instruct:free",
            quality_score=0.94,
            speed_score=0.82,
            cost_score=1.0,
            capabilities=["coding", "reasoning", "data_analysis"],
            is_active=True,
            score_type="Prototype benchmark",
            description="State-of-the-art open code model with specialized coding and math reasoning."
        ),

        # --- Ollama Local Pre-trained Models (Zero Key) ---
        ModelRecord(
            id="ollama-llama-3.2",
            name="Ollama Llama 3.2 (Local Pre-trained)",
            provider="ollama",
            model_name="llama3.2",
            quality_score=0.85,
            speed_score=0.92,
            cost_score=1.0,
            capabilities=["general", "coding", "summarization", "reasoning"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Locally running pre-trained Llama 3.2 via Ollama on your computer with 0 API keys."
        ),
        ModelRecord(
            id="ollama-mistral-7b",
            name="Ollama Mistral 7B (Local Pre-trained)",
            provider="ollama",
            model_name="mistral",
            quality_score=0.86,
            speed_score=0.88,
            cost_score=1.0,
            capabilities=["general", "coding", "reasoning"],
            is_active=True,
            score_type="Prototype benchmark",
            description="Locally running pre-trained Mistral 7B via Ollama with full privacy and zero costs."
        ),
    ]


async def seed_initial_models(db: AsyncSession) -> None:
    """Seeds default models and ensures all catalog models are present in database."""
    result = await db.execute(select(ModelRecord.id))
    existing_ids = set(result.scalars().all())

    models = get_initial_models()
    added_count = 0
    for m in models:
        if m.id not in existing_ids:
            db.add(m)
            added_count += 1

    if added_count > 0:
        await db.commit()
        logger.info(f"Successfully seeded {added_count} new models into registry.")
