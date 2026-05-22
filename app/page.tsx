import { prisma } from '@/lib/db';

export default async function Dashboard() {
  const [total, newCount, inWork, closed, callsToday] = await Promise.all([
    prisma.salon.count(),
    prisma.salon.count({ where: { status: 'NEW' } }),
    prisma.salon.count({ where: { status: 'IN_WORK' } }),
    prisma.salon.count({ where: { status: 'CLOSED' } }),
    prisma.call.count({ where: { startedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } }),
  ]);

  const stats = [
    { label: 'Салонов в базе', value: total },
    { label: 'Новых', value: newCount },
    { label: 'В работе', value: inWork },
    { label: 'Сделок закрыто', value: closed },
    { label: 'Звонков сегодня', value: callsToday },
  ];

  return (
    <div>
      <h1>Дашборд</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
        {stats.map(s => (
          <div key={s.label} className="card">
            <div style={{ fontSize: 12, color: '#666' }}>{s.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{s.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
