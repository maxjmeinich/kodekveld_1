import type {NextRequest} from 'next/server';

export interface RetrievedDoc { id: string; score: number; content: string; url?: string; }
export interface RAGResponse { answer: string; sources: string[]; }

const SEARCH_ENDPOINT = process.env.AZURE_SEARCH_ENDPOINT;
const SEARCH_INDEX = process.env.AZURE_SEARCH_INDEX;
const SEARCH_KEY = process.env.AZURE_SEARCH_API_KEY;
const OPENAI_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT;
const OPENAI_DEPLOYMENT = process.env.AZURE_OPENAI_DEPLOYMENT;
const OPENAI_KEY = process.env.AZURE_OPENAI_API_KEY;

function envInvariant() {
  const missing = [
    ['AZURE_SEARCH_ENDPOINT', SEARCH_ENDPOINT],
    ['AZURE_SEARCH_INDEX', SEARCH_INDEX],
    ['AZURE_SEARCH_API_KEY', SEARCH_KEY],
    ['AZURE_OPENAI_ENDPOINT', OPENAI_ENDPOINT],
    ['AZURE_OPENAI_DEPLOYMENT', OPENAI_DEPLOYMENT],
    ['AZURE_OPENAI_API_KEY', OPENAI_KEY]
  ].filter(([,v]) => !v).map(([k])=>k);
  if(missing.length) throw new Error('Missing env vars: ' + missing.join(', '));
}

export async function retrieve(question: string, topK = Number(process.env.RETRIEVAL_TOP_K || 5), minScore = Number(process.env.MIN_SCORE_THRESHOLD || 0.25)): Promise<RetrievedDoc[]> {
  envInvariant();
  const url = `${SEARCH_ENDPOINT}/indexes/${SEARCH_INDEX}/docs/search?api-version=2023-11-01-preview`;
  const body = {
    search: question,
    queryType: 'semantic',
    semanticConfiguration: 'default',
    top: topK,
  };
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': SEARCH_KEY as string
    },
    body: JSON.stringify(body)
  });
  if(!res.ok) throw new Error('Search failed');
  const data = await res.json();
  const docs: RetrievedDoc[] = (data.value || []).map((d: any) => ({
    id: d['id'] || d['@search.documentId'] || d['metadata_storage_name'] || crypto.randomUUID(),
    score: d['@search.score'] ?? 0,
    content: d['content'] || d['text'] || JSON.stringify(d).slice(0,400),
    url: d['url'] || d['source_url']
  })).filter(d => d.score >= minScore);
  return docs;
}

function buildPrompt(question: string, docs: RetrievedDoc[]): string {
  const header = 'You are an internal HR assistant for Avo Consulting. Answer ONLY from the provided sources. Cite sources by ID in a Sources section.';
  const sourcesBlock = docs.map((d,i)=>`[${i+1}] (ID: ${d.id})\n${d.content.substring(0, 1200)}`).join('\n\n');
  return `${header}\n\nSOURCES:\n${sourcesBlock}\n\nQUESTION: ${question}\n\nAnswer:`;
}

export async function generateAnswer(question: string, docs: RetrievedDoc[]): Promise<RAGResponse> {
  envInvariant();
  if(docs.length === 0) {
    return {answer: 'I do not have enough indexed HR information to confidently answer that. Please refine your question or contact HR directly.', sources: []};
  }
  const prompt = buildPrompt(question, docs);
  const completionUrl = `${OPENAI_ENDPOINT}/openai/deployments/${OPENAI_DEPLOYMENT}/chat/completions?api-version=2024-02-15-preview`;
  const body = {
    messages: [
      {role: 'system', content: 'You are a concise assistant.'},
      {role: 'user', content: prompt}
    ],
    temperature: 0.2,
    max_tokens: 600
  };
  const res = await fetch(completionUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': OPENAI_KEY as string
    },
    body: JSON.stringify(body)
  });
  if(!res.ok) throw new Error('LLM generation failed');
  const data = await res.json();
  const answer = data.choices?.[0]?.message?.content?.trim() || 'No answer generated.';
  const sources = docs.map(d=> d.url ? `${d.id} (${d.url})` : d.id);
  // Ensure sources section present
  const hasSources = /Sources:/i.test(answer);
  const finalAnswer = hasSources ? answer : `${answer}\n\nSources: ${sources.join(', ')}`;
  return {answer: finalAnswer, sources};
}
