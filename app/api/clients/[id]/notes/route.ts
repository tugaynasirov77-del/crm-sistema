import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { text } = await req.json();
  if (!text?.trim()) return NextResponse.json({ error: 'empty' }, { status: 400 });
  const note = await prisma.note.create({ data: { clientId: params.id, text: text.trim(), authorId: user.id } });
  await prisma.client.update({ where: { id: params.id }, data: { updatedAt: new Date() } });
  return NextResponse.json({ id: note.id });
}
