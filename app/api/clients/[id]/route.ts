import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';

const FIELDS = ['name', 'phone', 'email', 'city', 'company', 'instagram', 'telegram', 'website', 'status'] as const;

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const b = await req.json();
  const data: any = {};
  for (const f of FIELDS) if (f in b) data[f] = b[f] === '' ? null : b[f];
  if ('dealAmount' in b) data.dealAmount = b.dealAmount === '' || b.dealAmount == null ? null : Number(b.dealAmount);
  await prisma.client.update({ where: { id: params.id }, data });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await prisma.client.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
