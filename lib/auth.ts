import crypto from 'crypto';
import { prisma } from './db';

export type TgUser = { id: number; username?: string; first_name?: string; last_name?: string };

export function verifyInitData(initData: string, botToken: string): TgUser | null {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');
  const dataCheckString = [...params.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const calc = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');
  if (calc !== hash) return null;
  const userRaw = params.get('user');
  if (!userRaw) return null;
  try { return JSON.parse(userRaw) as TgUser; } catch { return null; }
}

export async function getCurrentUser(initData: string | null) {
  if (process.env.DEV_BYPASS_AUTH === '1') {
    return prisma.user.upsert({
      where: { tgId: BigInt(0) },
      update: {},
      create: { tgId: BigInt(0), name: 'dev', tgUsername: 'dev' },
    });
  }
  if (!initData) return null;
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  const tgUser = verifyInitData(initData, token);
  if (!tgUser) return null;

  const allowed = (process.env.ALLOWED_TG_IDS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (allowed.length && !allowed.includes(String(tgUser.id))) return null;

  return prisma.user.upsert({
    where: { tgId: BigInt(tgUser.id) },
    update: { tgUsername: tgUser.username, name: [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') || 'user' },
    create: {
      tgId: BigInt(tgUser.id),
      tgUsername: tgUser.username,
      name: [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') || 'user',
    },
  });
}
