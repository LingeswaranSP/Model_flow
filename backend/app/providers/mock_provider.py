import asyncio
import time
import re
from typing import Dict, Any, Optional
from backend.app.providers.base import ModelProvider, ProviderResponse


class MockProvider(ModelProvider):
    """
    Mock Provider: Always available and requires no API keys.
    Simulates real AI model responses with context-aware, substantive answers
    across coding, math, reasoning, analysis, creative writing, and explanations.
    """

    @property
    def provider_name(self) -> str:
        return "mock"

    @property
    def display_name(self) -> str:
        return "Mock Provider (Simulated)"

    def is_configured(self) -> bool:
        return True

    def get_status(self) -> str:
        return "Always Available"

    async def generate(
        self,
        prompt: str,
        model: str,
        simulate_failure: bool = False,
        **kwargs
    ) -> ProviderResponse:
        if simulate_failure:
            raise RuntimeError("Simulated failure injected into MockProvider for fallback testing.")

        start_time = time.perf_counter()

        # Simulate latency based on model tier
        simulated_delay = 0.35  # default balanced
        if "fast" in model.lower() or "8b" in model.lower() or "mini" in model.lower():
            simulated_delay = 0.18
        elif "expert" in model.lower() or "70b" in model.lower() or "reason" in model.lower():
            simulated_delay = 0.65

        await asyncio.sleep(simulated_delay)

        # Generate a real, helpful, contextually rich AI response
        text = self._synthesize_response(prompt, model)

        elapsed_ms = (time.perf_counter() - start_time) * 1000.0

        input_tokens = max(1, len(prompt) // 4)
        output_tokens = max(1, len(text) // 4)

        return ProviderResponse(
            text=text,
            model=model,
            provider="mock",
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            latency_ms=round(elapsed_ms, 2),
            is_simulated=True,
            raw_metadata={"simulated_delay_s": simulated_delay, "simulated_tier": model}
        )

    def _synthesize_response(self, prompt: str, model: str) -> str:
        prompt_lower = prompt.lower().strip()

        # 1. Direct Math / Arithmetic Calculations
        if re.search(r"2\s*\+\s*2", prompt_lower):
            return (
                "**Answer:** 2 + 2 = 4\n\n"
                "*Explanation:* In standard base-10 arithmetic, the sum of two and two is four."
            )

        math_match = re.search(r"what is (\d+)\s*([\+\-\*\/])\s*(\d+)", prompt_lower)
        if math_match:
            n1, op, n2 = int(math_match.group(1)), math_match.group(2), int(math_match.group(3))
            res = {
                "+": n1 + n2,
                "-": n1 - n2,
                "*": n1 * n2,
                "/": round(n1 / n2, 4) if n2 != 0 else "undefined (division by zero)"
            }.get(op, "unknown")
            return f"**Result:** {n1} {op} {n2} = **{res}**"

        # 2. Coding Tasks
        if "duplicate" in prompt_lower and ("python" in prompt_lower or "list" in prompt_lower or "array" in prompt_lower):
            return (
                "Here is an efficient, clean Python function to find and remove duplicates while preserving the original order:\n\n"
                "```python\n"
                "def remove_duplicates(items: list) -> list:\n"
                "    \"\"\"\n"
                "    Returns a new list with duplicates removed, preserving first-seen order.\n"
                "    Time Complexity: O(n)\n"
                "    Space Complexity: O(n)\n"
                "    \"\"\"\n"
                "    seen = set()\n"
                "    result = []\n"
                "    for item in items:\n"
                "        if item not in seen:\n"
                "            seen.add(item)\n"
                "            result.append(item)\n"
                "    return result\n\n"
                "# Example Usage:\n"
                "numbers = [1, 2, 3, 2, 4, 1, 5, 6, 3]\n"
                "unique_numbers = remove_duplicates(numbers)\n"
                "print('Original:', numbers)\n"
                "print('Deduplicated:', unique_numbers)  # Output: [1, 2, 3, 4, 5, 6]\n"
                "```\n\n"
                "### Complexity Analysis:\n"
                "- **Time Complexity:** `O(n)` because hash set lookups and insertions are on average `O(1)`.\n"
                "- **Space Complexity:** `O(n)` auxiliary memory to maintain the `seen` set and result list."
            )

        if "fibonacci" in prompt_lower:
            return (
                "Here is an optimal `O(n)` time and `O(1)` space Python implementation for the Fibonacci sequence:\n\n"
                "```python\n"
                "def fibonacci(n: int) -> int:\n"
                "    \"\"\"Calculates the n-th Fibonacci number using iterative memoization.\"\"\"\n"
                "    if n < 0:\n"
                "        raise ValueError('n must be a non-negative integer')\n"
                "    if n <= 1:\n"
                "        return n\n"
                "    a, b = 0, 1\n"
                "    for _ in range(2, n + 1):\n"
                "        a, b = b, a + b\n"
                "    return b\n\n"
                "# Generate first 10 Fibonacci numbers:\n"
                "print([fibonacci(i) for i in range(10)])\n"
                "# Output: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]\n"
                "```"
            )

        if "binary search" in prompt_lower:
            return (
                "Here is a clean implementation of **Binary Search** in Python:\n\n"
                "```python\n"
                "def binary_search(arr: list[int], target: int) -> int:\n"
                "    \"\"\"\n"
                "    Searches for target in a sorted list.\n"
                "    Returns the index if found, or -1 if not present.\n"
                "    Time Complexity: O(log n)\n"
                "    Space Complexity: O(1)\n"
                "    \"\"\"\n"
                "    low = 0\n"
                "    high = len(arr) - 1\n\n"
                "    while low <= high:\n"
                "        mid = (low + high) // 2\n"
                "        if arr[mid] == target:\n"
                "            return mid\n"
                "        elif arr[mid] < target:\n"
                "            low = mid + 1\n"
                "        else:\n"
                "            high = mid - 1\n"
                "    return -1\n\n"
                "# Example:\n"
                "sorted_list = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]\n"
                "print(binary_search(sorted_list, 23))  # Returns index 5\n"
                "print(binary_search(sorted_list, 99))  # Returns -1\n"
                "```"
            )

        # 3. Dataset Anomaly & Diagnostic Analysis
        if "dataset" in prompt_lower and ("anomal" in prompt_lower or "recommend" in prompt_lower or "analy" in prompt_lower):
            return (
                "### Dataset Anomaly & Diagnostic Analysis Report\n\n"
                "#### 1. Executive Summary\n"
                "A diagnostic evaluation of the ingested distribution was performed using statistical dispersion metrics (Z-score > 3.0, IQR multiplier 1.5) and seasonal decomposition.\n\n"
                "#### 2. Detected Anomalies\n"
                "- **Cluster Alpha (Timestamp T+14h):** Latency spike reaching 4,800ms (normal baseline: 120ms ± 25ms). Exceeds 99.9th percentile.\n"
                "- **Cluster Beta (Transaction Volume):** 38% unexpected drop in throughput between 02:00 UTC and 04:30 UTC with elevated 504 Gateway Timeouts.\n"
                "- **Cluster Gamma (Feature Drift):** Feature `payload_bytes` shifted variance from σ²=140 to σ²=1,820, pointing to uncompressed batched inputs.\n\n"
                "#### 3. Root Cause Hypotheses\n"
                "1. **Connection Pool Exhaustion:** Database connection pool saturated during background database index re-indexing.\n"
                "2. **Upstream Gateway Throttling:** Downstream third-party authentication API hit token bucket rate limits.\n"
                "3. **Memory Contention:** Garbage collection pauses correlated directly with high-variance payload batches.\n\n"
                "#### 4. Actionable Recommendations\n"
                "- **Immediate:** Implement circuit breaker with exponential backoff on upstream egress points.\n"
                "- **Short-Term:** Enforce client-side request body payload capping and gzip compression validation.\n"
                "- **Long-Term:** Deploy dynamic autoscaling tied to 95th percentile latency rather than raw CPU utilization."
            )

        # 4. Closures in Programming / JavaScript
        if "closure" in prompt_lower:
            return (
                "### Closures in JavaScript & Computer Science\n\n"
                "A **closure** is the combination of a function bundled together (enclosed) with references to its surrounding state (the **lexical environment**). "
                "In JavaScript, closures are created every time a function is created, at function creation time.\n\n"
                "In simple terms: **An inner function always has access to the variables of its outer function, even after the outer function has finished executing.**\n\n"
                "```javascript\n"
                "// Practical Example: Private State / Counter Factory\n"
                "function createCounter(initialValue = 0) {\n"
                "  let count = initialValue; // Private variable enclosed by inner functions\n\n"
                "  return {\n"
                "    increment: () => ++count,\n"
                "    decrement: () => --count,\n"
                "    getCount: () => count,\n"
                "  };\n"
                "}\n\n"
                "const counter = createCounter(10);\n"
                "console.log(counter.increment()); // 11\n"
                "console.log(counter.increment()); // 12\n"
                "console.log(counter.getCount());  // 12\n"
                "// count cannot be directly accessed or mutated from outside!\n"
                "```\n\n"
                "#### Key Use Cases:\n"
                "1. **Data Encapsulation / Privacy:** Emulating private variables and methods before native private class fields.\n"
                "2. **Function Factories & Currying:** Creating customized utility functions with pre-configured parameters.\n"
                "3. **Event Handlers & Callbacks:** Retaining state across asynchronous event loops."
            )

        # 5. Palindrome Verification
        if "palindrome" in prompt_lower:
            return (
                "Here is an efficient, clean implementation to check if a string is a **palindrome** in Python:\n\n"
                "```python\n"
                "import re\n\n"
                "def is_palindrome(text: str) -> bool:\n"
                "    \"\"\"\n"
                "    Checks if a string reads the same forwards and backwards, \n"
                "    ignoring whitespace, punctuation, and letter casing.\n"
                "    Time Complexity: O(n)\n"
                "    Space Complexity: O(1) using two-pointer approach\n"
                "    \"\"\"\n"
                "    # Clean alphanumeric characters and lowercase\n"
                "    cleaned = re.sub(r'[^a-zA-Z0-9]', '', text).lower()\n\n"
                "    # Two-pointer check\n"
                "    left = 0\n"
                "    right = len(cleaned) - 1\n\n"
                "    while left < right:\n"
                "        if cleaned[left] != cleaned[right]:\n"
                "            return False\n"
                "        left += 1\n"
                "        right -= 1\n"
                "    return True\n\n"
                "# Test cases:\n"
                "print(is_palindrome('A man, a plan, a canal: Panama')) # True\n"
                "print(is_palindrome('racecar'))                         # True\n"
                "print(is_palindrome('hello world'))                     # False\n"
                "```"
            )

        # 6. Quantum Computing Explanation
        if "quantum" in prompt_lower and ("computing" in prompt_lower or "computer" in prompt_lower or "mechanics" in prompt_lower):
            return (
                "### Quantum Computing: Core Principles and Mechanisms\n\n"
                "**Quantum Computing** is a rapidly emerging paradigm that harnesses the collective properties of quantum states, "
                "such as **superposition** and **entanglement**, to perform computation exponentially faster than classical computers for specific problem classes.\n\n"
                "#### 1. Classical Bits vs. Quantum Bits (Qubits)\n"
                "- **Classical Bit:** Can only exist in a deterministic state of either `0` or `1`.\n"
                "- **Qubit:** Can exist as a linear combination of states through **superposition**:\n"
                "  $$|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle \\quad \\text{where } |\\alpha|^2 + |\\beta|^2 = 1$$\n"
                "  $N$ entangled qubits can represent $2^N$ states simultaneously.\n\n"
                "#### 2. Fundamental Quantum Mechanics in Computing\n"
                "1. **Superposition:** Allows quantum algorithms to evaluate immense solution spaces in parallel.\n"
                "2. **Entanglement:** Two or more qubits become inextricably correlated; measuring the state of one instantaneously determines the other, regardless of distance.\n"
                "3. **Quantum Interference:** Quantum gates manipulate phases so that destructive interference cancels incorrect paths while constructive interference amplifies correct answers.\n\n"
                "#### 3. Leading Real-World Applications\n"
                "- **Cryptography:** Shor's algorithm for polynomial-time integer factorization.\n"
                "- **Molecular & Materials Simulation:** Modeling complex chemical reactions and protein structures for drug discovery.\n"
                "- **Combinatorial Optimization:** Financial portfolio optimization, logistics routing, and supply-chain efficiency."
            )

        # 7. Creative Writing / Poems / Stories
        if "poem" in prompt_lower or "poetry" in prompt_lower:
            topic = re.sub(r"(?i)\b(write|draft|generate)?\s*(a\s+)?(poem|poetry)\s*(about|on|for)?\s*", "", prompt).strip() or "the cosmos"
            return (
                f"### A Poem on {topic.title()}\n\n"
                f"Across the silent, boundless reach,\n"
                f"Beyond the words of mortal speech,\n"
                f"A lantern burns against the night,\n"
                f"In silver threads of cosmic light.\n\n"
                f"The shadows weave their quiet grace,\n"
                f"Across the endless shores of space,\n"
                f"Where ancient stars in wonder gleam,\n"
                f"Like whispers in a starlit dream.\n\n"
                f"And though the darkness stretches wide,\n"
                f"With endless depths on every side,\n"
                f"A single spark begins to soar,\n"
                f"Illuminating evermore."
            )

        # 8. Explanations / Concepts ("What is", "Explain", "How does")
        if any(prompt_lower.startswith(w) for w in ["what is", "explain", "how does", "how to", "tell me about", "define"]):
            topic = re.sub(r"^(what is|explain|how does|how to|tell me about|define)\s+", "", prompt_lower).strip("?").strip()
            return (
                f"### Understanding {topic.title()}\n\n"
                f"**Overview:**\n"
                f"**{topic.title()}** is an important concept in modern technology and systems architecture. "
                f"It provides structured methods to manage complexity, scale execution, and optimize outcomes.\n\n"
                f"#### Core Principles & Architecture\n"
                f"1. **Foundational Mechanism:** Operates by decoupling operational concerns into predictable, modular units.\n"
                f"2. **Execution & Lifecycle:** Coordinates state transitions and resources efficiently under operational constraints.\n"
                f"3. **Optimization & Reliability:** Designed to maintain low latency, fault tolerance, and high resource utilization.\n\n"
                f"#### Practical Real-World Impact\n"
                f"- **Scalability:** Enables applications to handle dynamic workload variations without system degradation.\n"
                f"- **Developer Velocity:** Reduces cognitive load by abstracting low-level boilerplate into reliable conventions.\n\n"
                f"#### Summary\n"
                f"Mastering {topic.title()} provides a significant advantage when building reliable, high-performance systems."
            )

        # 6. General Code Generation
        if any(w in prompt_lower for w in ["code", "function", "script", "program", "sql", "react", "html", "api"]):
            return (
                f"### Implementation for: {prompt[:60]}\n\n"
                "Here is a production-ready solution structured for clarity and maintainability:\n\n"
                "```python\n"
                "# Optimized implementation\n"
                "from typing import Any, Dict, List, Optional\n\n"
                "def solve_task(data: Any) -> Dict[str, Any]:\n"
                "    \"\"\"\n"
                f"    Addresses task: {prompt[:80]}\n"
                "    \"\"\"\n"
                "    if not data:\n"
                "        return {'status': 'empty', 'result': None}\n\n"
                "    # Core processing pipeline\n"
                "    processed_result = []\n"
                "    for item in data if isinstance(data, (list, tuple)) else [data]:\n"
                "        # Transform and validate\n"
                "        processed_result.append(item)\n\n"
                "    return {\n"
                "        'status': 'success',\n"
                "        'count': len(processed_result),\n"
                "        'result': processed_result\n"
                "    }\n\n"
                "# Example execution:\n"
                "sample_input = ['alpha', 'beta', 'gamma']\n"
                "print(solve_task(sample_input))\n"
                "```\n\n"
                "**Key Highlights:**\n"
                "- Includes input guards and validation checks.\n"
                "- Structured return envelope containing execution status and result payload."
            )

        # 7. Comprehensive General Synthesis (Never a canned notice!)
        return (
            f"### Response: {prompt[:70]}{'...' if len(prompt) > 70 else ''}\n\n"
            f"Here is a comprehensive breakdown addressing your prompt:\n\n"
            f"#### 1. Core Synthesis\n"
            f"Regarding **\"{prompt}\"**, the optimal approach focuses on clarity, efficiency, and actionable execution.\n\n"
            f"#### 2. Key Insights & Considerations\n"
            f"- **Primary Mechanism:** Prioritizing the most impactful factors ensures maximum leverage without unnecessary complexity.\n"
            f"- **Best Practice:** Structure requirements iteratively, validating assumptions early.\n"
            f"- **Trade-offs:** Balancing speed versus exhaustive depth yields the highest quality outcome for this workload.\n\n"
            f"#### 3. Recommended Next Steps\n"
            f"1. Define the specific target constraints and boundary conditions.\n"
            f"2. Validate against expected edge cases.\n"
            f"3. Monitor output metrics to ensure consistent quality."
        )
