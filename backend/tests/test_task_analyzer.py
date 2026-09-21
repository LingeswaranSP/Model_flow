import pytest
from backend.app.services.task_analyzer import task_analyzer


def test_simple_task_analysis():
    prompt = "What is 2 + 2?"
    analysis = task_analyzer.analyze(prompt)

    assert analysis.complexity == "low"
    assert analysis.complexity_score <= 0.40
    assert analysis.speed_requirement >= 0.85
    assert analysis.cost_sensitivity >= 0.80
    assert "general" in analysis.required_capabilities


def test_coding_task_analysis():
    prompt = "Write a Python function to remove duplicates from a list."
    analysis = task_analyzer.analyze(prompt)

    assert analysis.task_type == "coding"
    assert analysis.complexity in ["medium", "high"]
    assert "coding" in analysis.required_capabilities
    assert analysis.quality_requirement >= 0.80


def test_complex_data_analysis():
    prompt = "Analyze this dataset, identify anomalies, explain possible causes, and provide recommendations."
    analysis = task_analyzer.analyze(prompt)

    assert analysis.task_type == "data_analysis"
    assert analysis.complexity == "high"
    assert analysis.complexity_score >= 0.70
    assert analysis.quality_requirement >= 0.90
    assert "data_analysis" in analysis.required_capabilities


def test_summarization_task():
    prompt = "Summarize the key points of this article into three bullet points."
    analysis = task_analyzer.analyze(prompt)

    assert analysis.task_type == "summarization"
    assert "summarization" in analysis.required_capabilities
