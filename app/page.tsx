import React, {useState} from 'react';

export default function HomePage() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if(!question.trim()) return;
    setLoading(true); setError(null); setAnswer(null); setSources([]);
    try {
      const res = await fetch('/api/query', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({question})});
      if(!res.ok) {
        const data = await res.json().catch(()=>({message: res.statusText}));
        throw new Error(data.message || 'Request failed');
      }
      const data = await res.json();
      setAnswer(data.answer);
      setSources(data.sources || []);
    } catch (err:any) {
      setError(err.message);
    } finally { setLoading(false); }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm font-medium text-neutral-400">Ask an HR question</label>
        <div className="flex gap-2">
          <input
            value={question}
            onChange={e=>setQuestion(e.target.value)}
            placeholder="e.g. What is our parental leave policy?"
            className="flex-1 rounded-md bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-600 outline-none"
          />
          <button disabled={loading} className="px-4 py-2 rounded-md bg-brand-600 hover:bg-brand-700 text-sm font-semibold disabled:opacity-40">{loading? 'Searching...' : 'Ask'}</button>
        </div>
      </form>
      {error && <div className="text-red-400 text-sm">{error}</div>}
      {answer && (
        <div className="space-y-4">
          <div className="p-4 rounded-md bg-neutral-900 border border-neutral-800 shadow">
            <h2 className="text-sm font-semibold mb-2 text-neutral-300">Answer</h2>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{answer}</p>
          </div>
          <div className="p-4 rounded-md bg-neutral-900 border border-neutral-800">
            <h3 className="text-xs uppercase tracking-wide text-neutral-400 mb-2">Sources</h3>
            <ul className="list-disc list-inside space-y-1 text-xs text-neutral-500">
              {sources.map(s => <li key={s}>{s}</li>)}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
