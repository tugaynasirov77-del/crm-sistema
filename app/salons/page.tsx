'use client';
import { useEffect, useState } from 'react';

type Salon = {
  id: string; name: string; phone: string; city?: string | null;
  rating?: number | null; mastersCount?: number | null; status: string; aiScore?: number | null;
};

export default function SalonsPage() {
  const [salons, setSalons] = useState<Salon[]>([]);
  const [minRating, setMinRating] = useState(0);
  const [minMasters, setMinMasters] = useState(0);
  const [importing, setImporting] = useState(false);

  const load = async () => {
    const params = new URLSearchParams({ minRating: String(minRating), minMasters: String(minMasters) });
    const r = await fetch(`/api/salons?${params}`);
    setSalons(await r.json());
  };
  useEffect(() => { load(); }, [minRating, minMasters]);

  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImporting(true);
    const fd = new FormData();
    fd.append('file', f);
    const r = await fetch('/api/salons/import', { method: 'POST', body: fd });
    const j = await r.json();
    alert(`Импортировано: ${j.imported} (пропущено: ${j.skipped})`);
    setImporting(false);
    load();
  };

  return (
    <div>
      <h1>Салоны ({salons.length})</h1>
      <div className="card row">
        <label>Рейтинг ≥ <input type="number" step="0.1" value={minRating} onChange={e => setMinRating(+e.target.value)} style={{ width: 80 }} /></label>
        <label>Мастеров ≥ <input type="number" value={minMasters} onChange={e => setMinMasters(+e.target.value)} style={{ width: 80 }} /></label>
        <div style={{ marginLeft: 'auto' }}>
          <label className="primary" style={{ padding: '8px 14px', background: '#007aff', color: '#fff', borderRadius: 6, cursor: 'pointer' }}>
            {importing ? 'Импорт...' : 'Импорт CSV'}
            <input type="file" accept=".csv" onChange={onImport} hidden />
          </label>
        </div>
      </div>
      <table>
        <thead><tr><th>Название</th><th>Телефон</th><th>Город</th><th>★</th><th>Мастеров</th><th>Статус</th><th>AI</th><th></th></tr></thead>
        <tbody>
          {salons.map(s => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.phone}</td>
              <td>{s.city ?? '—'}</td>
              <td>{s.rating ?? '—'}</td>
              <td>{s.mastersCount ?? '—'}</td>
              <td><span className={`badge ${s.status.toLowerCase()}`}>{s.status}</span></td>
              <td>{s.aiScore?.toFixed(2) ?? '—'}</td>
              <td><a href={`/dialer?salonId=${s.id}`}>Позвонить</a></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 16, fontSize: 13, color: '#666' }}>
        Формат CSV: <code>name,phone,address,city,rating,mastersCount,category</code>
      </div>
    </div>
  );
}
