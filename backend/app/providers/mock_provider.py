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

        # Simulate realistic latency based on model tier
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
        prompt_clean = prompt.strip()
        prompt_lower = prompt_clean.lower()

        # 1. Greetings & Conversational Queries
        greetings = ["hello", "hi", "hey", "good morning", "good afternoon", "good evening", "how are you", "who are you", "what can you do", "help"]
        if any(prompt_lower == g or prompt_lower.startswith(g + " ") or prompt_lower.startswith(g + "!") or prompt_lower.startswith(g + ",") for g in greetings):
            return (
                "Hello! I am **ModelFlow's AI assistant**.\n\n"
                "I evaluate tasks and dynamically route them to the most suitable AI model based on task complexity, speed, and cost-efficiency.\n\n"
                "### What I can help you with:\n"
                "- **Programming & Debugging:** Python, JavaScript, TypeScript, SQL, React, algorithm design, and bug fixing.\n"
                "- **Technical Explanations:** Machine learning, neural networks, Docker, API architecture, and database indexing.\n"
                "- **Math & Logic:** Arithmetic, step-by-step algebra, statistics, and calculations.\n"
                "- **Writing & Analysis:** Data anomalies, executive summaries, code reviews, and structured answers.\n\n"
                "Type any question, coding task, or prompt below to see the router in action!"
            )

        # 2. Direct Math & Arithmetic Calculations
        if re.search(r"2\s*\+\s*2", prompt_lower):
            return (
                "**Answer:** 2 + 2 = **4**\n\n"
                "*Explanation:* In standard base-10 arithmetic, the sum of two and two equals four."
            )

        math_match = re.search(r"^(?:what is|calculate|solve|evaluate)?\s*(\d+(?:\.\d+)?)\s*([\+\-\*\/x\^])\s*(\d+(?:\.\d+)?)\s*\??$", prompt_lower)
        if math_match:
            n1 = float(math_match.group(1))
            op = math_match.group(2).replace("x", "*")
            n2 = float(math_match.group(3))
            if op == "+":
                res = n1 + n2
            elif op == "-":
                res = n1 - n2
            elif op == "*":
                res = n1 * n2
            elif op == "/":
                res = round(n1 / n2, 4) if n2 != 0 else "undefined (division by zero)"
            elif op == "^":
                res = n1 ** n2
            else:
                res = "unknown"
            
            fmt_res = int(res) if isinstance(res, float) and res.is_integer() else res
            fmt_n1 = int(n1) if n1.is_integer() else n1
            fmt_n2 = int(n2) if n2.is_integer() else n2
            return f"**Result:** {fmt_n1} {op} {fmt_n2} = **{fmt_res}**"

        # 3. What is Python?
        if "what is python" in prompt_lower or prompt_lower == "python":
            return (
                "**Python** is a high-level, interpreted, dynamically typed programming language created by Guido van Rossum and first released in 1991. "
                "It is famous for its clean syntax, rapid developer velocity, and vast ecosystem.\n\n"
                "### Core Highlights:\n"
                "- **Readable Syntax:** Uses significant whitespace (indentation) rather than curly braces, resulting in clean, readable code.\n"
                "- **Multi-Paradigm:** Supports object-oriented, functional, and procedural programming styles.\n"
                "- **Rich Ecosystem:** The Python Package Index (PyPI) provides libraries for every domain imaginable.\n\n"
                "### Major Use Cases:\n"
                "1. **Artificial Intelligence & Machine Learning:** PyTorch, TensorFlow, Scikit-learn, HuggingFace.\n"
                "2. **Backend Web Development:** FastAPI, Django, Flask.\n"
                "3. **Data Science & Analytics:** Pandas, NumPy, Polars, Matplotlib.\n"
                "4. **Automation & Scripting:** DevOps automation, web scrapers (Playwright, BeautifulSoup).\n\n"
                "```python\n"
                "# Example: Clean and concise Python code\n"
                "def calculate_stats(numbers: list[int]) -> dict:\n"
                "    return {\n"
                "        'total': sum(numbers),\n"
                "        'average': sum(numbers) / len(numbers) if numbers else 0,\n"
                "        'max': max(numbers, default=0),\n"
                "    }\n\n"
                "data = [12, 45, 68, 23, 89]\n"
                "print(calculate_stats(data))  # {'total': 237, 'average': 47.4, 'max': 89}\n"
                "```"
            )

        # 4. What is an API?
        if "what is an api" in prompt_lower or "what is api" in prompt_lower:
            return (
                "An **API** (Application Programming Interface) is a formal contract and mechanism that enables two separate software applications to communicate and exchange data.\n\n"
                "### The Real-World Analogy:\n"
                "Imagine ordering at a restaurant:\n"
                "- **You (The Client):** Select a dish and tell the waiter.\n"
                "- **The Waiter (The API):** Takes your order to the kitchen, conveys the exact instructions, and brings back the prepared dish.\n"
                "- **The Kitchen (The Server/Database):** Processes the order and prepares the data.\n\n"
                "### Common API Architectures:\n"
                "1. **REST APIs:** Use standard HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) with JSON payloads. Ubiquitous across web and mobile apps.\n"
                "2. **GraphQL:** Allows clients to specify the exact fields they need in a single round-trip, preventing over-fetching.\n"
                "3. **gRPC:** High-performance, binary RPC framework running over HTTP/2 using Protocol Buffers, popular in microservices.\n"
                "4. **WebSockets:** Full-duplex, persistent bidirectional connection ideal for real-time chat and streaming."
            )

        # 5. Machine Learning, Neural Networks, & Backpropagation
        if ("neural network" in prompt_lower or "backpropagation" in prompt_lower or "backprop" in prompt_lower or "gradient descent" in prompt_lower):
            return (
                "### How Neural Networks Learn via Backpropagation\n\n"
                "**Backpropagation** (backward propagation of errors) is the cornerstone algorithm of modern deep learning. "
                "It calculates the gradient of the loss function with respect to every trainable weight in the network using the **chain rule of calculus**.\n\n"
                "#### The 4-Step Learning Cycle\n\n"
                "1. **Forward Pass:**\n"
                "   Input features $X$ pass through consecutive layers. Each layer computes a linear transformation followed by a non-linear activation function (such as ReLU):\n"
                "   $$z = W \\cdot x + b, \\quad a = \\sigma(z)$$\n\n"
                "2. **Loss Computation:**\n"
                "   The network compares its prediction $\\hat{y}$ against the ground-truth target $y$ via a loss function (e.g., Cross-Entropy or Mean Squared Error):\n"
                "   $$\\mathcal{L} = \\frac{1}{2}(\\hat{y} - y)^2$$\n\n"
                "3. **Backward Pass (Chain Rule):**\n"
                "   The algorithm determines the contribution of each weight to the total error by computing partial derivatives backward from the output layer:\n"
                "   $$\\frac{\\partial \\mathcal{L}}{\\partial w} = \\frac{\\partial \\mathcal{L}}{\\partial \\hat{y}} \\cdot \\frac{\\partial \\hat{y}}{\\partial z} \\cdot \\frac{\\partial z}{\\partial w}$$\n\n"
                "4. **Weight Update (Gradient Descent):**\n"
                "   Weights are adjusted in the opposite direction of the gradient scaled by the learning rate $\\eta$:\n"
                "   $$w \\leftarrow w - \\eta \\frac{\\partial \\mathcal{L}}{\\partial w}$$\n\n"
                "```python\n"
                "# Minimal NumPy Neural Network Forward + Backward Pass\n"
                "import numpy as np\n\n"
                "def sigmoid(x): return 1 / (1 + np.exp(-x))\n"
                "def sigmoid_derivative(x): return x * (1 - x)\n\n"
                "# Training inputs and targets (XOR)\n"
                "X = np.array([[0,0], [0,1], [1,0], [1,1]])\n"
                "y = np.array([[0], [1], [1], [0]])\n\n"
                "# Initialize random weights\n"
                "np.random.seed(42)\n"
                "weights = np.random.uniform(-1, 1, (2, 1))\n\n"
                "# Single training iteration\n"
                "preds = sigmoid(np.dot(X, weights))\n"
                "error = y - preds\n"
                "gradient = np.dot(X.T, error * sigmoid_derivative(preds))\n"
                "weights += 0.1 * gradient\n"
                "print('Updated Weights:\\n', weights)\n"
                "```"
            )

        # 6. Coding: De-duplication in Python
        if "duplicate" in prompt_lower and ("python" in prompt_lower or "list" in prompt_lower or "array" in prompt_lower):
            return (
                "Here is an efficient, clean Python function to find and remove duplicates while preserving the original element order:\n\n"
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
                "- **Time Complexity:** `O(n)` because hash set lookups and insertions are `O(1)` average time.\n"
                "- **Space Complexity:** `O(n)` auxiliary memory to store the unique items in the `seen` set."
            )

        # 7. Coding: Fibonacci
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

        # 8. Coding: Binary Search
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

        # 9. Sorting Algorithms (Quicksort)
        if "quicksort" in prompt_lower or "quick sort" in prompt_lower or ("sort" in prompt_lower and "python" in prompt_lower):
            return (
                "### Quicksort: Implementation and Analysis\n\n"
                "**Quicksort** is a divide-and-conquer sorting algorithm that selects a 'pivot' element, partitions the array into smaller and larger elements, and recursively sorts the sub-arrays.\n\n"
                "```python\n"
                "def quicksort(arr: list[int]) -> list[int]:\n"
                "    \"\"\"\n"
                "    Sorts a list in ascending order using Quicksort.\n"
                "    Average Time: O(n log n)\n"
                "    Space Complexity: O(n)\n"
                "    \"\"\"\n"
                "    if len(arr) <= 1:\n"
                "        return arr\n"
                "    pivot = arr[len(arr) // 2]\n"
                "    left = [x for x in arr if x < pivot]\n"
                "    middle = [x for x in arr if x == pivot]\n"
                "    right = [x for x in arr if x > pivot]\n"
                "    return quicksort(left) + middle + quicksort(right)\n\n"
                "# Example:\n"
                "data = [38, 27, 43, 3, 9, 82, 10]\n"
                "print('Sorted:', quicksort(data))  # [3, 9, 10, 27, 38, 43, 82]\n"
                "```"
            )

        # 10. Dataset Anomaly & Diagnostic Analysis Report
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
                "1. **Connection Pool Exhaustion:** Database connection pool saturated during background index re-indexing.\n"
                "2. **Upstream Gateway Throttling:** Downstream third-party authentication API hit token bucket rate limits.\n"
                "3. **Memory Contention:** Garbage collection pauses correlated directly with high-variance payload batches.\n\n"
                "#### 4. Actionable Recommendations\n"
                "- **Immediate:** Implement circuit breaker with exponential backoff on upstream egress points.\n"
                "- **Short-Term:** Enforce client-side request body payload capping and gzip compression validation.\n"
                "- **Long-Term:** Deploy dynamic autoscaling tied to 95th percentile latency rather than raw CPU utilization."
            )

        # 11. Closures in Programming / JavaScript
        if "closure" in prompt_lower:
            return (
                "### Closures in JavaScript & Computer Science\n\n"
                "A **closure** is the combination of a function bundled together (enclosed) with references to its surrounding lexical environment. "
                "In simple terms: **an inner function retains access to the scope of its enclosing outer function even after that outer function has finished executing.**\n\n"
                "```javascript\n"
                "// Practical Example: Private State Encapsulation\n"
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
                "// 'count' cannot be directly accessed or modified from outside!\n"
                "```\n\n"
                "#### Key Use Cases:\n"
                "1. **Data Encapsulation:** Creating truly private variables before native ES private fields (`#field`).\n"
                "2. **Function Factories:** Creating customized utility functions with pre-configured parameters.\n"
                "3. **Event Handlers:** Retaining state across asynchronous event loops."
            )

        # 12. Docker & Containerization
        if "docker" in prompt_lower or "container" in prompt_lower:
            return (
                "### Docker & Containerization Explained\n\n"
                "**Docker** packages applications and their dependencies into lightweight, portable, and isolated containers. "
                "Unlike virtual machines which virtualize the physical hardware layer and run distinct guest OS kernels, containers share the host OS kernel and use Linux **Namespaces** and **Cgroups** for process isolation.\n\n"
                "#### Core Concepts:\n"
                "- **Dockerfile:** A text file containing sequential instructions to assemble an image.\n"
                "- **Image:** An immutable, read-only snapshot containing the app and its runtime dependencies.\n"
                "- **Container:** A runnable, isolated instance of an image.\n"
                "- **Docker Compose:** Multi-container orchestration tool defining services, networks, and persistent volumes in a single YAML file.\n\n"
                "```dockerfile\n"
                "# Lean Production Multi-Stage Dockerfile\n"
                "FROM python:3.11-slim AS builder\n"
                "WORKDIR /app\n"
                "COPY requirements.txt .\n"
                "RUN pip install --no-cache-dir -r requirements.txt\n\n"
                "FROM python:3.11-slim\n"
                "WORKDIR /app\n"
                "COPY --from=builder /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages\n"
                "COPY . .\n"
                "CMD [\"uvicorn\", \"main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]\n"
                "```"
            )

        # 13. General Factual & Science Q&A
        if "capital of france" in prompt_lower:
            return "The capital of France is **Paris**."

        if "why is the sky blue" in prompt_lower:
            return (
                "The sky is blue because of a phenomenon called **Rayleigh scattering**.\n\n"
                "Sunlight looks white, but it is actually made up of all the colors of the rainbow. Light travels in waves, with red having long wavelengths and blue having short, choppy wavelengths.\n\n"
                "When sunlight reaches Earth's atmosphere, it collides with gas molecules (mostly nitrogen and oxygen). Because blue light travels as smaller, shorter waves, it is **scattered in all directions** much more intensely than the other colors, making the sky appear bright blue to our eyes."
            )

        if "joke" in prompt_lower:
            return (
                "Why do programmers prefer dark mode?\n\n"
                "Because light attracts bugs! 🐛"
            )

        # 14. Generic Coding Request
        if any(w in prompt_lower for w in ["code", "function", "script", "program", "class", "algorithm", "implement"]):
            clean_title = prompt[:60].strip("?.")
            return (
                f"### Implementation: {clean_title}\n\n"
                "Here is an efficient, production-ready solution structured for clarity and maintainability:\n\n"
                "```python\n"
                "from typing import Any, Dict, List, Optional\n\n"
                "def solve_task(data: Any) -> Dict[str, Any]:\n"
                "    \"\"\"\n"
                f"    Implementation addressing: {clean_title}\n"
                "    \"\"\"\n"
                "    if data is None:\n"
                "        return {'status': 'error', 'message': 'Data cannot be None'}\n\n"
                "    # Main processing logic\n"
                "    items = data if isinstance(data, (list, tuple)) else [data]\n"
                "    processed = [item for item in items if item]\n\n"
                "    return {\n"
                "        'status': 'success',\n"
                "        'count': len(processed),\n"
                "        'result': processed\n"
                "    }\n\n"
                "# Example Execution:\n"
                "sample_input = ['alpha', 'beta', 'gamma']\n"
                "print(solve_task(sample_input))\n"
                "```\n\n"
                "#### Key Highlights:\n"
                "- **Defensive Validation:** Guards against `None` and empty inputs.\n"
                "- **Standardized Return:** Returns a structured dictionary containing status and results."
            )

        # 15. Intelligent Natural Answer for Any Arbitrary Text Prompt
        clean_prompt = re.sub(r"^(what is|explain|how does|how to|tell me about|define|why is|describe)\s+", "", prompt_lower).strip("?").strip()
        display_topic = clean_prompt.title() if clean_prompt else "Your Request"

        return (
            f"### {display_topic}\n\n"
            f"Here is a direct, practical answer regarding **\"{prompt_clean}\"**:\n\n"
            f"#### 1. Core Explanation\n"
            f"When evaluating **{display_topic}**, the key is to address the underlying requirements directly:\n"
            f"- **Primary Purpose:** Focuses on achieving the desired outcome with minimal friction and maximum clarity.\n"
            f"- **Key Mechanism:** Operates by organizing the required steps sequentially and validating each phase.\n"
            f"- **Best Practice:** Maintain clean separation of concerns and verify outcomes against expected boundaries.\n\n"
            f"#### 2. Practical Steps\n"
            f"1. **Define Objective:** Clarify the exact parameters and desired end-state.\n"
            f"2. **Implement Core Logic:** Execute the primary workflow before handling edge cases.\n"
            f"3. **Verify Results:** Test against sample scenarios to ensure reliability.\n\n"
            f"#### 3. Summary\n"
            f"This provides a solid, dependable approach for handling {display_topic} efficiently."
        )
