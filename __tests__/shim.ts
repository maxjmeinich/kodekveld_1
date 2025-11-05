export function buildPromptTestShim(question: string, docs: {id:string; content:string; score:number}[]) {
  const sourcesBlock = docs.map((d,i)=>`[${i+1}] (ID: ${d.id})\n${d.content}`).join('\n\n');
  return `SOURCES:\n${sourcesBlock}\n\nQUESTION: ${question}`;
}
