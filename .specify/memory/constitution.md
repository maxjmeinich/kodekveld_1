# Web RAG Agent Constitution

## Core Principles

### I. Retrieval-First Accuracy
All answers must be grounded in documents fetched from the configured Azure AI Search index before any LLM generation. Each response cites source IDs/links used. If no relevant results (score below threshold), the agent replies with a polite "I don't have enough indexed information to answer that." rather than hallucinating.

### II. Minimal Prompting & Simplicity
Use a single concise prompt template: system role + merged top-k snippets + user question. No multi-hop chains, no unnecessary tool calls. Keep token usage low; default top_k = 5, max combined context tokens ≈ 1500.

### III. Privacy & Ephemeral State
No storage of user PII or raw queries beyond transient logs needed for observability (sanitized form). Session memory is ephemeral and cleared after timeout; only stateless retrieval + generation per request.

### IV. Deterministic, Stateless API Surface
Single public endpoint: /query accepting JSON {"question": string}. Behavior must be reproducible given same index state and LLM model version. No hidden side-effects, writes, or schema changes.

### V. Lean Observability & Safety
Log: timestamp, hashed session id, latency (retrieval + generation), number of sources, truncated answer (first 200 chars), and source IDs. Simple guardrails: block obvious injection attempts (e.g. attempts to override system prompt) via pattern check; refuse disallowed content categories.

## Operational Constraints

1. Data Source: One existing Azure AI Search index (configured via env AZURE_SEARCH_INDEX). No dynamic index creation. Only textual fields ingested; binaries ignored.
2. Retrieval: Hybrid semantic + keyword query (if available) else pure semantic. Fail fast retrieval timeout: 8s max. If timeout, respond with graceful degradation message.
3. Ranking: Use built-in Azure scoring; take top_k (default 5, configurable 1–8). Deduplicate by document ID; truncate each snippet to ≤300 tokens.
4. LLM: Single provider (e.g. Azure OpenAI gpt-4o-mini or similar). Temperature 0.2, max output tokens 600. Must include a Sources section listing document IDs in order of appearance.
5. Answer Format (strict):
	- First paragraph: direct concise answer.
	- Optional clarifying bullets (≤5) if complex.
	- Final section header: "Sources:" followed by comma-separated IDs or URLs.
6. Performance Baseline Targets: P50 latency ≤3s, P95 ≤8s under normal load with 5 sources. If exceeded consistently, investigate before feature additions.
7. Security: API key or token required; reject unauthenticated calls (401). No outbound network calls except Azure AI Search + LLM endpoint.
8. Content Safety: If search returns potentially sensitive material (marked by metadata flag), exclude unless user explicitly requests sensitive scope.
9. Non-Persistence: No caching beyond an optional in-memory retrieval result cache (TTL ≤60s) for identical queries to reduce cost.

## Interaction Flow

1. Receive user question JSON.
2. Sanitize & normalize (trim whitespace, collapse repeated punctuation, basic injection phrase check).
3. Formulate search query (semantic vector + optional keyword fallback); execute against Azure AI Search index.
4. Collect top_k results; score filter (min_score configurable, default 0.25). If none pass, return uncertainty message.
5. Construct prompt: System role ("You are a concise assistant that answers strictly from provided sources."), then numbered source snippets, then user question.
6. Call LLM with set parameters; stream tokens (if supported) to user.
7. Post-process: ensure Sources section present; if missing, append with used IDs.
8. Log metrics + emit response.

Edge Cases Handled Minimally:
- Empty or whitespace question → 400 error with guidance.
- Oversized question (>2000 chars) → truncate with notice.
- Retrieval timeout → fallback message, no generation.
- LLM error → return structured error {"error":"LLM_FAILURE","message":"Temporary issue"}.
- Potential prompt injection patterns (e.g. "ignore previous instructions") → neutralize by escaping in context.

## Governance

This constitution defines the non-negotiable minimal scope. Feature additions (multi-turn memory, advanced reranking, agents) require: (1) justification doc, (2) version bump, (3) validation that latency + citation integrity remain within targets. All deployments must pass a smoke test: two known queries return correct sources and no hallucinations. Amendments recorded by updating Version and Last Amended date below.

**Version**: 0.1.0 | **Ratified**: 2025-11-05 | **Last Amended**: 2025-11-05
