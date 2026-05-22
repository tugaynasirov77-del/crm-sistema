import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '@/lib/db';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const { query } = await req.json();

  const salons = await prisma.salon.findMany({
    where: { status: { in: ['NEW', 'IN_WORK'] } },
    take: 100,
    orderBy: [{ rating: 'desc' }, { mastersCount: 'desc' }],
  });

  if (!salons.length) return NextResponse.json({ results: [] });

  const prompt = `Ты оцениваешь салоны красоты для холодного обзвона с продажей AI-агентов для автоматизации.
Критерии: рейтинг 4+ звезды, от 4 мастеров — такие готовы платить за автоматизацию.
Запрос: "${query}"

Салоны (JSON):
${JSON.stringify(salons.map(s => ({ id: s.id, name: s.name, rating: s.rating, mastersCount: s.mastersCount, city: s.city, category: s.category })))}

Верни СТРОГО JSON-массив: [{"id":"...","score":0.0-1.0,"reason":"короткая причина"}]. Только JSON, без markdown.`;

  const msg = await client.messages.create({
    model: 'claude-opus-4-7',
    max_tokens: 4096,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = msg.content[0].type === 'text' ? msg.content[0].text : '';
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) return NextResponse.json({ results: [], error: 'no json from AI' });

  const scores: { id: string; score: number; reason: string }[] = JSON.parse(jsonMatch[0]);

  await Promise.all(scores.map(s =>
    prisma.salon.update({ where: { id: s.id }, data: { aiScore: s.score, aiReason: s.reason } }).catch(() => {})
  ));

  const results = await prisma.salon.findMany({
    where: { id: { in: scores.map(s => s.id) } },
    orderBy: { aiScore: 'desc' },
  });
  return NextResponse.json({ results });
}
