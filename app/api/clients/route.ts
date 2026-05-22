import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const b = await req.json();
  if (!b.name?.trim()) return NextResponse.json({ error: 'name required' }, { status: 400 });
  const client = await prisma.client.create({
    data: {
      name: b.name.trim(),
      phone: b.phone || null, email: b.email || null, city: b.city || null,
      company: b.company || null, instagram: b.instagram || null, telegram: b.telegram || null,
      website: b.website || null,
      dealAmount: b.dealAmount ? Number(b.dealAmount) : null,
      status: b.status || 'NEW',
      ownerId: user.id,
    },
  });
  return NextResponse.json({ id: client.id });
}
