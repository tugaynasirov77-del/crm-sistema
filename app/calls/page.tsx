import { prisma } from '@/lib/db';

export default async function CallsPage() {
  const calls = await prisma.call.findMany({
    orderBy: { startedAt: 'desc' },
    take: 200,
    include: { salon: true },
  });
  return (
    <div>
      <h1>История звонков</h1>
      <table>
        <thead><tr><th>Дата</th><th>Салон</th><th>Телефон</th><th>Длит.</th><th>Итог</th><th>Заметки</th><th>Запись</th></tr></thead>
        <tbody>
          {calls.map(c => (
            <tr key={c.id}>
              <td>{c.startedAt.toLocaleString('ru')}</td>
              <td>{c.salon.name}</td>
              <td>{c.salon.phone}</td>
              <td>{c.durationSec ?? 0}с</td>
              <td><span className={`badge ${c.outcome === 'CLOSED' ? 'closed' : c.outcome === 'REFUSED' ? 'refused' : 'in_work'}`}>{c.outcome}</span></td>
              <td style={{ maxWidth: 300 }}>{c.notes ?? '—'}</td>
              <td>{c.recordingUrl ? <audio controls src={c.recordingUrl} style={{ height: 32 }} /> : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
