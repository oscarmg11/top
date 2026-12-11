import { redirect } from 'react-router';
export type ChatGPTUser = {
  userId: string; displayName: string; email: string; fullName: string | null;
};
// Development only. Production denies identity until real auth is configured.
export function getChatGPTUser(request: Request): ChatGPTUser | null {
  if (!import.meta.env.DEV) return null;
  const url = new URL(request.url);
  if (!['127.0.0.1:4300', 'localhost:4300'].includes(url.host)) return null;
  if (request.headers.get('sec-fetch-site') === 'cross-site') return null;
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return null;
  if (!(request.headers.get('cookie') || '').split(';').some(c => c.trim() === 'top-local=1')) return null;
  return { userId: 'local-developer', displayName: 'Mi perfil local', email: 'local@example.test', fullName: 'Mi perfil local' };
}
export function requireChatGPTUser(request: Request): ChatGPTUser {
  const user = getChatGPTUser(request);
  if (user) return user;
  throw redirect('/bienvenida');
}
