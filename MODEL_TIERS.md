# Model Quality Tiers

TokenWise AI groups models into three task-specific quality tiers in `src/lib/model-tiers/tiers.ts`:
- **Tier 3 (Frontier)**: Required when the user selects `must-stay-frontier`.
- **Tier 2 (Good Enough / Mid-tier)**: Eligible when the user selects `good-enough` or `cheapest-that-works`.
- **Tier 1 (Cheapest that works)**: Eligible only when the user selects `cheapest-that-works`.

## Placements by Task Type & Public Sources

1. **Chat & Conversational Assistant (`chat`)**
   - **Tier 3**: `gpt-4o`, `gpt-4.1`, `claude-opus-4`, `claude-sonnet-4`, `gemini-2.5-pro` — Top-ranked general chat & instruction-following models on Chatbot Arena (https://lmarena.ai/) and provider flagship docs (https://openai.com/api/, https://docs.anthropic.com/, https://ai.google.dev/gemini-api/docs/models).
   - **Tier 2**: `gpt-4.1-mini`, `gemini-2.5-flash`, `deepseek-chat`, `deepseek-reasoner`, `mistral-large`, `mistral-small`, `claude-3-5-haiku`, `llama-3.3-70b-versatile`, `qwen-2.5-32b`.
   - **Tier 1**: `gpt-4o-mini`, `gpt-4.1-nano`, `gemini-2.5-flash-lite`, `ministral-8b`, `llama-3.1-8b-instant`.

2. **Classification & Extraction (`classification-extraction`)**
   - **Tier 3**: Flagships plus `gpt-4.1-mini`, `gemini-2.5-flash`, `mistral-large`, `deepseek-reasoner` — Structured JSON/schema adherence benchmarks and provider structured-output docs show mid-tier models match frontier accuracy on bounded classification tasks.
   - **Tier 2**: `claude-3-5-haiku`, `deepseek-chat`, `gpt-4o-mini`, `mistral-small`, `llama-3.3-70b-versatile`, `qwen-2.5-32b`.
   - **Tier 1**: `gpt-4.1-nano`, `gemini-2.5-flash-lite`, `ministral-8b`, `llama-3.1-8b-instant`.

3. **Summarization (`summarization`) & RAG / Q&A (`rag-qa`)**
   - **Tier 3**: `gpt-4o`, `gpt-4.1`, `claude-opus-4`, `claude-sonnet-4`, `gemini-2.5-pro` (long-context needle-in-a-haystack & faithfulness leaders per provider model cards).
   - **Tier 2**: `gpt-4.1-mini`, `gemini-2.5-flash`, `claude-3-5-haiku`, `deepseek-chat`, `mistral-large`, `mistral-small`, `llama-3.3-70b-versatile`, `qwen-2.5-32b`.
   - **Tier 1**: `gpt-4o-mini`, `gpt-4.1-nano`, `gemini-2.5-flash-lite`, `ministral-8b`, `llama-3.1-8b-instant`.

4. **Code Generation (`code-generation`) & Agentic / Multi-step (`agentic-multi-step`)**
   - **Tier 3**: `gpt-4o`, `gpt-4.1`, `claude-opus-4`, `claude-sonnet-4`, `gemini-2.5-pro`, `deepseek-reasoner` — SWE-bench / LiveCodeBench leaders (https://www.swebench.com/, https://livecodebench.github.io/).
   - **Tier 2**: `gpt-4.1-mini`, `gemini-2.5-flash`, `deepseek-chat`, `mistral-large`, `llama-3.3-70b-versatile`, `qwen-2.5-32b`.
   - **Tier 1**: `claude-3-5-haiku`, `gpt-4o-mini`, `mistral-small`, `gpt-4.1-nano`, `gemini-2.5-flash-lite`, `ministral-8b`, `llama-3.1-8b-instant`.

## Where Judgment Was Required
- **Claude Sonnet 4 in Tier 3**: Priced like a mid-tier model compared to Opus 4, yet consistently scores at frontier levels on coding and agentic benchmarks; placed in Tier 3 so `must-stay-frontier` users can still capture meaningful savings over Opus 4.
- **Small models on `code-generation` / `agentic-multi-step`**: Placed `gpt-4o-mini`, `claude-3-5-haiku`, and `mistral-small` in Tier 1 rather than Tier 2 for coding/agentic tasks so `good-enough` users are not prematurely downgraded to small models that struggle with multi-file tool calls.
