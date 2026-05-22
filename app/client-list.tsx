'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Client = { id: string; name: string; phone?: string | null; company?: string | null; city?: string | null; status: string; dealAmount?: string | null };
const STATUSES = ['ALL', 'NEW', 'IN_WORK', 'CLOSED', 'REFUSED'];
const LABELS: Record<string, string> = { ALL: 'Все', NEW: 'Новые', IN_WORK: 'В работе', CLOSED: 'Закрыто', REFUSED: 'Отказ' };

export default function ClientList({ initial, q, status }: { initial: Client[]; q: string; status: string }) {
  const router = useRouter();
  const [search, setSearch] = useState(q);

  const apply = (s: string, st: string) => {
    const p = new URLSearchParams();
    if (s) p.set('q', s);
    if (st && st !== 'ALL') p.set('status', st);
    router.push(`/?${p.toString()}`);
  };

  return (
    <div>
      <div className="header">Клиенты ({initial.length})</div>
      <div className="search">
        <input placeholder="Поиск по имени, телефону, компании" value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && apply(search, status)} />
      </div>
      <div className="chips">
        {STATUSES.map(s => (
          <div key={s} className={`chip ${status === s ? 'active' : ''}`} onClick={() => apply(search, s)}>
            {LABELS[s]}
          </div>
        ))}
      </div>
      {initial.length === 0 && <div className="card muted">Клиентов нет. Нажмите «＋ Добавить».</div>}
      {initial.map(c => (
        <a key={c.id} href={`/client/${c.id}`} className="card" style={{ display: 'block', color: 'inherit' }}>
          <div className="card-row">
            <div>
              <div style={{ fontWeight: 600 }}>{c.name}</div>
              <div className="muted">{[c.company, c.city].filter(Boolean).join(' · ') || c.phone || '—'}</div>
            </div>
            <span className={`badge ${c.status}`}>{LABELS[c.status] || c.status}</span>
          </div>
        </a>
      ))}
      <a href="/new" className="fab" style={{ background: '#007aff', color: '#fff' }}>＋</a>
    </div>
  );
}
