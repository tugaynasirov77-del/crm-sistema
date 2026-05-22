'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function NewClient() {
  const router = useRouter();
  const [f, setF] = useState({ name: '', phone: '', email: '', city: '', company: '', instagram: '', telegram: '', website: '', dealAmount: '', status: 'NEW' });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setF(s => ({ ...s, [k]: v }));

  const save = async () => {
    if (!f.name.trim()) return alert('Имя обязательно');
    setSaving(true);
    const r = await fetch('/api/clients', { method: 'POST', body: JSON.stringify(f) });
    const j = await r.json();
    setSaving(false);
    if (j.id) router.push(`/client/${j.id}`);
    else alert(j.error || 'Ошибка');
  };

  return (
    <div>
      <div className="header">Новый клиент</div>
      <label>Имя *</label><div style={{ padding: '0 12px' }}><input value={f.name} onChange={e => set('name', e.target.value)} /></div>
      <label>Телефон</label><div style={{ padding: '0 12px' }}><input value={f.phone} onChange={e => set('phone', e.target.value)} type="tel" /></div>
      <label>Email</label><div style={{ padding: '0 12px' }}><input value={f.email} onChange={e => set('email', e.target.value)} type="email" /></div>
      <label>Город</label><div style={{ padding: '0 12px' }}><input value={f.city} onChange={e => set('city', e.target.value)} /></div>
      <label>Компания</label><div style={{ padding: '0 12px' }}><input value={f.company} onChange={e => set('company', e.target.value)} /></div>
      <label>Instagram</label><div style={{ padding: '0 12px' }}><input value={f.instagram} onChange={e => set('instagram', e.target.value)} placeholder="@username" /></div>
      <label>Telegram</label><div style={{ padding: '0 12px' }}><input value={f.telegram} onChange={e => set('telegram', e.target.value)} placeholder="@username" /></div>
      <label>Сайт</label><div style={{ padding: '0 12px' }}><input value={f.website} onChange={e => set('website', e.target.value)} /></div>
      <label>Сумма сделки (₽)</label><div style={{ padding: '0 12px' }}><input value={f.dealAmount} onChange={e => set('dealAmount', e.target.value)} type="number" /></div>
      <label>Статус</label><div style={{ padding: '0 12px' }}>
        <select value={f.status} onChange={e => set('status', e.target.value)}>
          <option value="NEW">Новый</option><option value="IN_WORK">В работе</option>
          <option value="CLOSED">Закрыт</option><option value="REFUSED">Отказ</option>
        </select>
      </div>
      <div style={{ padding: 16 }}><button onClick={save} disabled={saving}>{saving ? 'Сохраняю...' : 'Сохранить'}</button></div>
    </div>
  );
}
