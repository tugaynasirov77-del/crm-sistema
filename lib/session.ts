import { cookies } from 'next/headers';
import { getCurrentUser } from './auth';

export async function requireUser() {
  const initData = cookies().get('tg_init')?.value || null;
  const user = await getCurrentUser(initData ? decodeURIComponent(initData) : null);
  return user;
}
