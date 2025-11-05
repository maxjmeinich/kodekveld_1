# Avo HR RAG Assistant

A sleek dark-mode web app for Avo Consulting employees to ask internal HR-related questions. Uses Azure AI Search for retrieval and Azure OpenAI for grounded answers with citations.

## Features
- Dark, modern UI (TailwindCSS)
- Single input → grounded answer with source citations
- Retrieval-augmented generation (RAG) pipeline
- Minimal latency focus
- Edge runtime API route (optional to switch to node)

## Tech Stack
- Next.js 14 (App Router, TypeScript)
- TailwindCSS
- Azure AI Search (semantic retrieval)
- Azure OpenAI (chat completion)
- Jest + Testing Library (basic tests)

## Environment Variables (.env.local)
Copy `.env.example` and fill values:
```
AZURE_SEARCH_ENDPOINT=https://<your>.search.windows.net
AZURE_SEARCH_INDEX=avo-hr
AZURE_SEARCH_API_KEY=...
AZURE_OPENAI_ENDPOINT=https://<your-openai>.openai.azure.com
AZURE_OPENAI_DEPLOYMENT=gpt-4o-mini
AZURE_OPENAI_API_KEY=...
RETRIEVAL_TOP_K=5
MIN_SCORE_THRESHOLD=0.25
```

## Development
```powershell
npm install
npm run dev
```
Open http://localhost:3000

## Query Flow
1. User enters question.
2. `/api/query` performs semantic search against Azure AI Search.
3. Top documents filtered by score; prompt built with snippets.
4. Azure OpenAI generates answer; sources appended if missing.
5. UI displays answer and sources.

## Testing
```powershell
npm test
```

## Roadmap
- Streaming responses
- Advanced reranking
- Role-based auth
- Source snippet highlighting

## License
Internal use only (Avo Consulting).
