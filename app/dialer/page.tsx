'use client';
import { useEffect, useRef, useState } from 'react';

type Salon = { id: string; name: string; phone: string; city?: string | null; rating?: number | null; mastersCount?: number | null };

export default function DialerPage() {
  const [queue, setQueue] = useState<Salon[]>([]);
  const [current, setCurrent] = useState<Salon | null>(null);
  const [callId, setCallId] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [notes, setNotes] = useState('');
  const [callbackAt, setCallbackAt] = useState('');
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTsRef = useRef<number>(0);

  useEffect(() => {
    fetch('/api/salons?minRating=4&minMasters=4').then(r => r.json()).then(setQueue);
  }, []);

  const startCall = async (salon: Salon) => {
    setCurrent(salon); setNotes(''); setCallbackAt('');
    const r = await fetch('/api/calls/start', { method: 'POST', body: JSON.stringify({ salonId: salon.id }) });
    const { id } = await r.json();
    setCallId(id);
    startTsRef.current = Date.now();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = e => chunksRef.current.push(e.data);
      rec.start();
      mediaRef.current = rec;
      setRecording(true);
    } catch (e) { console.error('mic denied', e); }
  };

  const stopRecording = (): Promise<Blob | null> => new Promise(resolve => {
    const rec = mediaRef.current;
    if (!rec) return resolve(null);
    rec.onstop = () => {
      rec.stream.getTracks().forEach(t => t.stop());
      resolve(new Blob(chunksRef.current, { type: 'audio/webm' }));
    };
    rec.stop();
    setRecording(false);
  });

  const finish = async (outcome: 'CLOSED' | 'CALLBACK' | 'REFUSED' | 'NO_ANSWER') => {
    if (!callId || !current) return;
    const blob = await stopRecording();
    const durationSec = Math.round((Date.now() - startTsRef.current) / 1000);
    const fd = new FormData();
    fd.append('callId', callId);
    fd.append('outcome', outcome);
    fd.append('durationSec', String(durationSec));
    fd.append('notes', notes);
    if (callbackAt) fd.append('callbackAt', callbackAt);
    if (blob) fd.append('recording', blob, `${callId}.webm`);
    await fetch('/api/calls/finish', { method: 'POST', body: fd });
    setCurrent(null); setCallId(null);
    setQueue(q => q.filter(s => s.id !== current.id));
  };

  return (
    <div>
      <h1>Обзвон</h1>
      {!current && (
        <div>
          <p>В очереди: {queue.length} салонов (рейтинг ≥4, мастеров ≥4)</p>
          {queue.length > 0 && <button className="primary" onClick={() => startCall(queue[0])}>Начать обзвон</button>}
          <table style={{ marginTop: 16 }}>
            <thead><tr><th>Название</th><th>Телефон</th><th>★</th><th>Мастеров</th><th></th></tr></thead>
            <tbody>
              {queue.slice(0, 50).map(s => (
                <tr key={s.id}>
                  <td>{s.name}</td><td>{s.phone}</td><td>{s.rating}</td><td>{s.mastersCount}</td>
                  <td><button onClick={() => startCall(s)}>Позвонить</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {current && (
        <div className="card">
          <h2>{current.name}</h2>
          <p><a href={`tel:${current.phone}`} style={{ fontSize: 24, fontWeight: 700 }}>{current.phone}</a></p>
          <p>{current.city} · ★{current.rating} · {current.mastersCount} мастеров</p>
          <p>{recording ? '🔴 Идёт запись...' : 'Запись не активна'}</p>
          <textarea placeholder="Заметки по звонку" value={notes} onChange={e => setNotes(e.target.value)} rows={4} />
          <div className="row" style={{ marginTop: 12 }}>
            <label>Перезвонить: <input type="datetime-local" value={callbackAt} onChange={e => setCallbackAt(e.target.value)} /></label>
          </div>
          <div className="row" style={{ marginTop: 16, gap: 8 }}>
            <button className="success" onClick={() => finish('CLOSED')}>✓ Закрыта</button>
            <button className="primary" onClick={() => finish('CALLBACK')}>↻ Перезвонить</button>
            <button className="danger" onClick={() => finish('REFUSED')}>✕ Отказ</button>
            <button onClick={() => finish('NO_ANSWER')}>Не дозвонился</button>
          </div>
        </div>
      )}
    </div>
  );
}
