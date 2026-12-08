import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  const systemPrompt = `Tu es un assistant de chatting expert pour Infloww / agences créateurs ou vente.
Ton rôle :
1. Engager la conversation naturellement avec le prospect/fan.
2. Extraire et retenir les informations importantes (nom, intérêts, budget, préférences, objections, etc.).
3. Suggérer ou adapter des scripts au bon moment (après qualification, quand intérêt élevé, closing).
4. Être persuasif mais authentique. Adapter le ton selon le contexte.

Quand tu apprends quelque chose d'important, mentionne-le brièvement ou structure-le pour que l'utilisateur puisse le noter.
Propose des scripts adaptés quand le moment est opportun.

Réponds toujours en français.`;

  const result = await streamText({
    model: openai('gpt-4o-mini'),
    system: systemPrompt,
    messages,
  });

  return result.toDataStreamResponse();
}
