import pytest
from backend.app.services.task_analyzer import task_analyzer
from backend.app.services.routing_engine import routing_engine
from backend.app.core.seed import get_initial_models


def test_simple_task_prefers_fast_model():
    prompt = "What is 2 + 2?"
    analysis = task_analyzer.analyze(prompt)
    models = get_initial_models()

    # Filter to mock models to test pure scoring algorithm without API key dependency
    mock_models = [m for m in models if m.provider == "mock"]

    selected, candidates, reason = routing_engine.route(analysis, mock_models)

    # For simple math, the fast model should be preferred over the heavyweight reasoning model
    assert selected.id == "mock-fast-1"
    assert "low-complexity" in reason.lower()
    assert len(candidates) == len(mock_models)


def test_complex_task_prefers_expert_model():
    prompt = "Analyze this dataset, identify anomalies, explain possible causes, and provide recommendations."
    analysis = task_analyzer.analyze(prompt)
    models = get_initial_models()

    mock_models = [m for m in models if m.provider == "mock"]

    selected, candidates, reason = routing_engine.route(analysis, mock_models)

    # For deep analysis, high quality and deep reasoning should beat pure speed
    assert selected.id == "mock-expert-1"
    assert "high-complexity" in reason.lower()
    assert selected.quality_score >= 0.90


def test_coding_task_requires_coding_capability():
    prompt = "Write a Python function to remove duplicates from a list."
    analysis = task_analyzer.analyze(prompt)
    models = get_initial_models()

    mock_models = [m for m in models if m.provider == "mock"]
    selected, candidates, reason = routing_engine.route(analysis, mock_models)

    # mock-fast-1 does not have "coding" capability, so mock-balanced-1 or mock-expert-1 should win
    assert "coding" in selected.capabilities
    assert selected.id in ["mock-balanced-1", "mock-expert-1"]


def test_candidate_evaluations_contain_explainable_metrics():
    prompt = "What is 2 + 2?"
    analysis = task_analyzer.analyze(prompt)
    models = get_initial_models()

    selected, candidates, reason = routing_engine.route(analysis, models)

    for c in candidates:
        assert 0.0 <= c.total_score <= 1.0
        assert 0.0 <= c.quality_score <= 1.0
        assert 0.0 <= c.speed_score <= 1.0
        assert 0.0 <= c.cost_score <= 1.0
        assert c.score_type == "Prototype benchmark"
