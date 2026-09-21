import re
from typing import List, Tuple
from backend.app.schemas.routing import TaskAnalysis


class TaskAnalyzer:
    """
    Rule-based & heuristic task analyzer for MVP.
    Evaluates prompts to classify task category, complexity, and target requirements.
    Designed modularly to allow replacement by ML-based classifiers.
    """

    # Keyword dictionaries for task categorization
    PATTERNS = {
        "coding": [
            r"\b(python|javascript|typescript|c\+\+|java|rust|go|sql|html|css)\b",
            r"\b(function|class|method|def|var|const|let|async|await|return)\b",
            r"\b(algorithm|array|list|dict|hashmap|tree|graph|binary search|regex)\b",
            r"\b(write a (script|program|code|function)|implement|refactor|debug|fix bug)\b",
            r"\b(duplicates?|pointer|recursion|leetcode|repository|endpoint)\b",
        ],
        "data_analysis": [
            r"\b(dataset|dataframe|csv|anomal(y|ies)|metrics|statistics|trend|outlier)\b",
            r"\b(analyze|investigate|correlation|distribution|variance|regression)\b",
            r"\b(root causes?|recommendations?|kpi|visualization|forecast)\b",
        ],
        "reasoning": [
            r"\b(why|reason|deduce|deduction|logic|logical|conclude|conclusion)\b",
            r"\b(step[- ]by[- ]step|thought process|implications?|paradox|puzzle)\b",
            r"\b(if .* then|compare and contrast|trade[- ]offs?|counterfactual)\b",
        ],
        "summarization": [
            r"\b(summariz(e|ation)|tl;?dr|summary|brief overview|condense|digest)\b",
            r"\b(key takeaways|bullet points summary|recap)\b",
        ],
        "translation": [
            r"\b(translate|translation|english to|spanish to|french to|german to)\b",
            r"\b(in (spanish|french|german|japanese|chinese|hindi|italian))\b",
        ],
        "classification": [
            r"\b(classify|categoriz(e|ation)|sentiment|tag this|label this|intent)\b",
        ],
        "creative_writing": [
            r"\b(poem|poetry|story|novel|creative writing|fiction|dialogue|lyrics|screenplay)\b",
        ],
    }

    def analyze(self, prompt: str) -> TaskAnalysis:
        clean_prompt = prompt.strip()
        lower_prompt = clean_prompt.lower()
        word_count = len(re.findall(r"\w+", clean_prompt))
        char_count = len(clean_prompt)

        # 1. Determine Task Type
        task_type, matched_capability = self._detect_task_type(lower_prompt)

        # 2. Determine Complexity Score [0.0 - 1.0]
        complexity_score, complexity_level, rationale_notes = self._calculate_complexity(
            clean_prompt, lower_prompt, word_count, task_type
        )

        # 3. Derive Quality, Speed, and Cost Sensitivity Requirements
        quality_req, speed_req, cost_sens = self._derive_requirements(complexity_level, complexity_score, task_type)

        # 4. Determine Required Capabilities
        required_capabilities = self._get_required_capabilities(task_type, complexity_level)

        rationale = (
            f"Classified as '{task_type.replace('_', ' ').title()}' with {complexity_level.upper()} complexity "
            f"(score {complexity_score:.2f}). {rationale_notes}"
        )

        return TaskAnalysis(
            task_type=task_type,
            complexity=complexity_level,
            complexity_score=complexity_score,
            quality_requirement=quality_req,
            speed_requirement=speed_req,
            cost_sensitivity=cost_sens,
            required_capabilities=required_capabilities,
            rationale=rationale
        )

    def _detect_task_type(self, text: str) -> Tuple[str, str]:
        scores = {}
        for category, patterns in self.PATTERNS.items():
            matches = sum(len(re.findall(p, text)) for p in patterns)
            if matches > 0:
                scores[category] = matches

        if not scores:
            return "general_question", "general"

        # Pick highest scoring category
        best_category = max(scores, key=scores.get)
        return best_category, best_category

    def _calculate_complexity(
        self, prompt: str, lower_prompt: str, word_count: int, task_type: str
    ) -> Tuple[float, str, str]:
        score = 0.20  # Base baseline
        notes = []

        # Length factor
        if word_count < 10:
            score += 0.05
            notes.append("short query")
        elif word_count < 35:
            score += 0.20
            notes.append("moderate length")
        elif word_count < 100:
            score += 0.35
            notes.append("multi-sentence context")
        else:
            score += 0.50
            notes.append("long complex prompt")

        # Multi-part instructions & multi-clause detection
        multi_parts = len(re.findall(r"(\band\b|\balso\b|\bthen\b|\bfurthermore\b|,\s*and\b|\bstep\b|,)", lower_prompt))
        action_verbs = len(re.findall(r"\b(analyze|identify|explain|provide|recommend|evaluate|investigate|compare|design|implement)\b", lower_prompt))
        if multi_parts >= 3 or action_verbs >= 3:
            score += 0.22
            notes.append("multi-clause composite requirements")
        elif multi_parts >= 1 or action_verbs >= 2:
            score += 0.12

        # In-depth analytical terms (stemmed)
        deep_terms = len(re.findall(
            r"\b(anomal\w*|root cause\w*|recommend\w*|optimiz\w*|cause\w*|diagnostic\w*|trade[- ]off\w*|architect\w*|benchmark\w*|edge case\w*)\b",
            lower_prompt
        ))
        if deep_terms >= 2:
            score += 0.28
            notes.append("analytical diagnostic keywords detected")
        elif deep_terms == 1:
            score += 0.15

        # Simple question patterns (fast path reduction)
        simple_patterns = [
            r"^what is \d+\s*[\+\-\*\/]\s*\d+\??$",
            r"^(hi|hello|hey|who is|what is the capital of|define )\b",
        ]
        for p in simple_patterns:
            if re.search(p, lower_prompt):
                score = min(score, 0.15)
                notes.append("simple factual question")
                break

        # Task type baseline adjustment
        if task_type in ["data_analysis", "reasoning"]:
            score += 0.15
        elif task_type == "coding":
            score += 0.10

        # Clamp between 0.05 and 0.98
        score = max(0.05, min(0.98, round(score, 2)))

        if score < 0.38:
            level = "low"
        elif score < 0.72:
            level = "medium"
        else:
            level = "high"

        notes_str = "; ".join(notes) if notes else "standard pattern analysis"
        return score, level, notes_str

    def _derive_requirements(
        self, complexity_level: str, score: float, task_type: str
    ) -> Tuple[float, float, float]:
        """
        Derives target quality, speed, and cost sensitivity weights.
        """
        if complexity_level == "low":
            # Simple task: High speed, High cost sensitivity (prefers cheapest/fastest), Medium quality
            quality_req = 0.65
            speed_req = 0.92
            cost_sens = 0.90
        elif complexity_level == "medium":
            # Medium task: Balanced
            quality_req = 0.82
            speed_req = 0.75
            cost_sens = 0.70
        else:
            # Complex task: High quality, High capability, Lower speed/cost sensitivity
            quality_req = 0.95
            speed_req = 0.45
            cost_sens = 0.40

        # Coding and Data Analysis elevate quality requirement
        if task_type in ["coding", "data_analysis"]:
            quality_req = min(1.0, quality_req + 0.05)

        return round(quality_req, 2), round(speed_req, 2), round(cost_sens, 2)

    def _get_required_capabilities(self, task_type: str, complexity_level: str) -> List[str]:
        caps = ["general"]
        if task_type != "general_question":
            caps.append(task_type)

        if complexity_level in ["medium", "high"]:
            if task_type == "coding":
                caps.append("coding")
            elif task_type == "data_analysis":
                caps.extend(["data_analysis", "reasoning"])
            elif task_type == "reasoning":
                caps.append("reasoning")

        # Return unique list
        return list(dict.fromkeys(caps))


task_analyzer = TaskAnalyzer()
