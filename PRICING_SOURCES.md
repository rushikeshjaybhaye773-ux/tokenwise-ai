# Pricing Sources

All prices below are in USD per 1 million tokens and are stored in `src/lib/pricing/catalog.ts`.

## OpenAI
- gpt-4o: input $2.50 / output $10.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- gpt-4.1: input $2.00 / output $8.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- gpt-4.1-mini: input $0.40 / output $1.60 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- gpt-4o-mini: input $0.15 / output $0.60 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- gpt-4.1-nano: input $0.10 / output $0.40 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
- Prompt caching: automatic read discount (50% off on GPT-4o at $1.25/1M; 75% off on GPT-4.1 family at $0.50/$0.10/$0.025 per 1M), no write surcharge — https://openai.com/api/pricing/ — checked 2026-12-16
- Batch API: 50% discount on input and output tokens (24h turnaround) — https://openai.com/api/pricing/ — checked 2026-12-16

## Anthropic
- claude-opus-4: input $15.00 / output $75.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- claude-sonnet-4: input $3.00 / output $15.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- claude-3-5-haiku: input $0.80 / output $4.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
- Prompt caching: write 1.25x base input ($18.75 / $3.75 / $1.00 per 1M) / read 0.1x base input ($1.50 / $0.30 / $0.08 per 1M) — https://www.anthropic.com/pricing — checked 2026-12-16
- Batch API: 50% discount on input and output tokens — https://www.anthropic.com/pricing — checked 2026-12-16

## Google (Gemini)
- gemini-2.5-pro: input $1.25 / output $10.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- gemini-2.5-flash: input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- gemini-2.5-flash-lite: input $0.10 / output $0.40 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching: context caching read 0.25x base input ($0.3125 / $0.075 / $0.025 per 1M) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch API: 50% discount on input and output tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

## Mistral
- mistral-large: input $2.00 / output $6.00 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
- mistral-small: input $0.15 / output $0.60 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
- ministral-8b: input $0.15 / output $0.15 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
- Prompt caching: read ~0.1x base input ($0.20 / $0.015 per 1M on Large/Small) — https://mistral.ai/pricing — checked 2026-12-16
- Batch API: 50% discount on input and output tokens — https://mistral.ai/pricing — checked 2026-12-16

## DeepSeek
- deepseek-reasoner (R1): input $0.55 / output $2.19 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- deepseek-chat (V3): input $0.27 / output $1.10 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Prompt caching: automatic cache hit $0.14 / $0.07 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Batch API: not supported in engine (0% discount applied) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16

## Hosted Open-Weight (Groq / Together)
- llama-3.3-70b-versatile (Groq): input $0.59 / output $0.79 per 1M tokens — https://groq.com/pricing/ — checked 2026-12-16
- qwen-2.5-32b (Together): input $0.80 / output $0.80 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-16
- llama-3.1-8b-instant (Groq): input $0.05 / output $0.08 per 1M tokens — https://groq.com/pricing/ — checked 2026-12-16
- Prompt caching & Batch API: not assumed for hosted open-weight endpoints (0% applied) — https://groq.com/pricing/ — checked 2026-12-16
