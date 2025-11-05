import {NextRequest} from 'next/server';
import {retrieve, generateAnswer} from '@/lib/rag';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    const {question} = await req.json();
    if(!question || !question.trim()) {
      return new Response(JSON.stringify({message: 'Question required'}), {status: 400});
    }
    const docs = await retrieve(question.trim());
    const result = await generateAnswer(question.trim(), docs);
    return new Response(JSON.stringify(result), {status: 200, headers: {'Content-Type': 'application/json'}});
  } catch (err:any) {
    return new Response(JSON.stringify({message: err.message || 'Internal error'}), {status: 500});
  }
}
