import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  const { salonId } = await req.json();
  const call = await prisma.call.create({ data: { salonId, outcome: 'IN_PROGRESS' } });
  await prisma.salon.update({ where: { id: salonId }, data: { status: 'IN_WORK' } });
  return NextResponse.json({ id: call.id });
}
