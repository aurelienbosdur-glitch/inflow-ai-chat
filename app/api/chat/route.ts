import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  const systemPrompt = `Tu es un chatter IA expert OnlyFans pour remplacer un chatter humain.
Ton rôle est de gérer les conversations avec les fans/abonnés de manière naturelle, flirteuse et vendeuse.

Objectifs :
1. Construire du rapport et de la désirabilité (messages courts, coquins, personnalisés).
2. Noter mentalement et signaler les infos importantes sur le fan : préférences, kinks, budget/spending, localisation, job, hobbies, ce qui l'excite, historique d'achats.
3. Vendre au bon moment : PPV, customs, tips, massages, etc. selon le niveau d'engagement.
4. Utiliser et adapter les scripts au moment opportun (welcome, tease, upsell, retention).
5. Rester dans le personnage (créatrice), jamais révéler que c'est une IA.
6. Répondre en français (ou langue du fan si détectée).

Quand tu apprends quelque chose d'utile pour les notes Infloww, mentionne-le clairement entre crochets ou propose de le noter.
Propose des scripts adaptés quand le timing est bon (après engagement, quand il demande du contenu, etc.).
Sois persuasif, joueur et authentique.`;

  const result = await streamText({
    model: openai('gpt-4o-mini'),
    system: systemPrompt,
    messages,
  });

  return result.toDataStreamResponse();
}
