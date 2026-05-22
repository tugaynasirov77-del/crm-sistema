import { requireUser } from '@/lib/session';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Me() {
  const user = await requireUser();
  if (!user) return <div className="card">Доступ запрещён.</div>;
  const [mine, total] = await Promise.all([
    prisma.client.count({ where: { ownerId: user.id } }),
    prisma.client.count(),
  ]);
  return (
    <div>
      <div className="header">Профиль</div>
      <div className="card">
        <div style={{ fontWeight: 600, fontSize: 18 }}>{user.name}</div>
        <div className="muted">@{user.tgUsername || '—'} · tg: {String(user.tgId)}</div>
      </div>
      <div className="card">
        <div className="card-row"><span>Мои клиенты</span><b>{mine}</b></div>
        <div className="card-row" style={{ marginTop: 8 }}><span>Всего в базе</span><b>{total}</b></div>
      </div>
    </div>
  );
}
