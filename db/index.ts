export function getDb(env: Cloudflare.Env) {
  if (!env.DB) throw new Error('D1 binding DB is unavailable');
  return env.DB;
}
