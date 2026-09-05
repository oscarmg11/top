import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
export type ChatGPTUser = {
  userId: string; displayName: string; email: string; fullName: string | null;
};
// Development only. Production denies identity until real auth is configured.
export async function getChatGPTUser(): Promise<ChatGPTUser | null> {
  if (!import.meta.env.DEV) return null;
  const h = await headers();
  if (!['127.0.0.1:4300', 'localhost:4300'].includes(h.get('host') || '')) return null;
  if (h.get('sec-fetch-site') === 'cross-site') return null;
  const origin = h.get('origin');
  if (origin && origin !== `http://${h.get('host')}`) return null;
  if (!(h.get('cookie') || '').split(';').some(c => c.trim() === 'myfive-local=1')) return null;
  return { userId: 'local-developer', displayName: 'Mi perfil local', email: 'local@example.test', fullName: 'Mi perfil local' };
}
export async function requireChatGPTUser(_returnTo: string): Promise<ChatGPTUser> {
  const user = await getChatGPTUser();
  if (user) return user;
  redirect('/bienvenida');
}
