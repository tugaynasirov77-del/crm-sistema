import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const minRating = Number(sp.get('minRating') || 0);
  const minMasters = Number(sp.get('minMasters') || 0);
  const salons = await prisma.salon.findMany({
    where: {
      rating: minRating ? { gte: minRating } : undefined,
      mastersCount: minMasters ? { gte: minMasters } : undefined,
    },
    orderBy: [{ aiScore: 'desc' }, { rating: 'desc' }],
    take: 500,
  });
  return NextResponse.json(salons);
}
