'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const STATUSES = [['NEW', 'Новый'], ['IN_WORK', 'В работе'], ['CLOSED', 'Закрыт'], ['REFUSED', 'Отказ']] as const;
const LABELS: Record<string, string> = Object.fromEntries(STATUSES);

export default function ClientCard({ client }: { client: any }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [f, setF] = useState({ ...client, dealAmount: client.dealAmount ?? '' });
  const [noteText, setNoteText] = useState('');
  const set = (k: string, v: string) => setF((s: any) => ({ ...s, [k]: v }));

  const save = async () => {
    const r = await fetch(`/api/clients/${client.id}`, { method: 'PATCH', body: JSON.stringify(f) });
    if (r.ok) { setEditing(false); router.refresh(); } else alert('Ошибка');
  };
  const changeStatus = async (status: string) => {
    await fetch(`/api/clients/${client.id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    router.refresh();
  };
  const addNote = async () => {
    if (!noteText.trim()) return;
    await fetch(`/api/clients/${client.id}/notes`, { method: 'POST', body: JSON.stringify({ text: noteText }) });
    setNoteText(''); router.refresh();
  };
  const del = async () => {
    if (!confirm('Удалить клиента?')) return;
    await fetch(`/api/clients/${client.id}`, { method: 'DELETE' });
    router.push('/');
  };

  if (editing) return (
    <div>
      <div className="header">Редактирование</div>
      {[['name', 'Имя'], ['phone', 'Телефон'], ['email', 'Email'], ['city', 'Город'], ['company', 'Компания'], ['instagram', 'Instagram'], ['telegram', 'Telegram'], ['website', 'Сайт'], ['dealAmount', 'Сумма (₽)']].map(([k, lbl]) => (
        <div key={k}>
          <label>{lbl}</label>
          <div style={{ padding: '0 12px' }}><input value={f[k] ?? ''} onChange={e => set(k, e.target.value)} /></div>
        </div>
      ))}
      <div className="row" style={{ padding: 16 }}>
        <button className="secondary" onClick={() => setEditing(false)}>Отмена</button>
        <button onClick={save}>Сохранить</button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="header">{client.name}</div>
      <div className="card">
        <div className="card-row" style={{ marginBottom: 12 }}>
          <span className={`badge ${client.status}`}>{LABELS[client.status]}</span>
          <button className="secondary" style={{ width: 'auto', padding: '6px 12px', fontSize: 13 }} onClick={() => setEditing(true)}>Изменить</button>
        </div>
        {client.phone && <div style={{ marginBottom: 6 }}>📞 <a href={`tel:${client.phone}`}>{client.phone}</a></div>}
        {client.email && <div style={{ marginBottom: 6 }}>✉️ <a href={`mailto:${client.email}`}>{client.email}</a></div>}
        {client.company && <div className="muted">🏢 {client.company}</div>}
        {client.city && <div className="muted">📍 {client.city}</div>}
        {client.instagram && <div>📷 <a href={`https://instagram.com/${client.instagram.replace('@', '')}`} target="_blank">{client.instagram}</a></div>}
        {client.telegram && <div>✈️ <a href={`https://t.me/${client.telegram.replace('@', '')}`} target="_blank">{client.telegram}</a></div>}
        {client.website && <div>🌐 <a href={client.website} target="_blank">{client.website}</a></div>}
        {client.dealAmount && <div style={{ marginTop: 6, fontWeight: 600 }}>💰 {Number(client.dealAmount).toLocaleString('ru')} ₽</div>}
      </div>

      <div style={{ padding: '4px 12px', fontSize: 13, color: '#8e8e93' }}>Сменить статус:</div>
      <div className="chips">
        {STATUSES.map(([v, lbl]) => (
          <div key={v} className={`chip ${client.status === v ? 'active' : ''}`} onClick={() => changeStatus(v)}>{lbl}</div>
        ))}
      </div>

      <div className="header" style={{ fontSize: 18 }}>Заметки</div>
      <div className="card">
        <textarea placeholder="Добавить заметку (после звонка, встречи и т.п.)" value={noteText} onChange={e => setNoteText(e.target.value)} />
        <button onClick={addNote} style={{ marginTop: 8 }}>Добавить</button>
      </div>
      {client.notes.map((n: any) => (
        <div key={n.id} className="card">
          <div className="muted" style={{ marginBottom: 4 }}>
            {new Date(n.createdAt).toLocaleString('ru')} · {n.author?.name || '—'}
          </div>
          <div style={{ whiteSpace: 'pre-wrap' }}>{n.text}</div>
        </div>
      ))}

      <div style={{ padding: 16 }}>
        <button className="danger" onClick={del}>Удалить клиента</button>
      </div>
    </div>
  );
}
