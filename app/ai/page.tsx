'use client';
import { useState } from 'react';

export default function AIPage() {
  const [query, setQuery] = useState('Найди салоны с рейтингом 4+ и от 4 мастеров, подходящие для AI-агентов');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const run = async () => {
    setLoading(true);
    const r = await fetch('/api/ai/score', { method: 'POST', body: JSON.stringify({ query }) });
    const j = await r.json();
    setResults(j.results || []);
    setLoading(false);
  };

  return (
    <div>
      <h1>AI-поиск подходящих салонов</h1>
      <div className="card">
        <textarea rows={3} value={query} onChange={e => setQuery(e.target.value)} />
        <button className="primary" onClick={run} disabled={loading} style={{ marginTop: 12 }}>
          {loading ? 'Анализирую...' : 'Найти и оценить'}
        </button>
      </div>
      <table>
        <thead><tr><th>Название</th><th>★</th><th>Мастеров</th><th>AI-оценка</th><th>Причина</th></tr></thead>
        <tbody>
          {results.map(s => (
            <tr key={s.id}>
              <td>{s.name}</td><td>{s.rating}</td><td>{s.mastersCount}</td>
              <td><b>{s.aiScore?.toFixed(2)}</b></td>
              <td style={{ maxWidth: 400 }}>{s.aiReason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
