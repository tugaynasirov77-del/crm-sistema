import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import ClientCard from './card';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: { id: string } }) {
  const user = await requireUser();
  if (!user) return <div className="card">Доступ запрещён.</div>;
  const client = await prisma.client.findUnique({
    where: { id: params.id },
    include: { notes: { orderBy: { createdAt: 'desc' }, include: { author: true } } },
  });
  if (!client) notFound();
  return <ClientCard client={JSON.parse(JSON.stringify(client))} />;
}
