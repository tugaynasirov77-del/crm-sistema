import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import ClientList from './client-list';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }: { searchParams: { q?: string; status?: string } }) {
  const user = await requireUser();
  if (!user) return <div className="card">Доступ запрещён. Откройте приложение через Telegram-бота.</div>;

  const q = searchParams.q?.trim();
  const status = searchParams.status as any;
  const clients = await prisma.client.findMany({
    where: {
      ...(status && status !== 'ALL' ? { status } : {}),
      ...(q ? { OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q } },
        { company: { contains: q, mode: 'insensitive' } },
      ] } : {}),
    },
    orderBy: { updatedAt: 'desc' },
    take: 200,
  });

  return <ClientList initial={JSON.parse(JSON.stringify(clients))} q={q || ''} status={status || 'ALL'} />;
}
