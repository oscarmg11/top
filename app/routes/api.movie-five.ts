import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { getDb } from '../../db';
import { getChatGPTUser } from '../chatgpt-auth';

export async function loader({ request, context }: LoaderFunctionArgs) {
  const slug = new URL(request.url).searchParams.get('slug');
  const user = getChatGPTUser(request);
  if (!slug && !user) return Response.json({ error: 'Inicia sesión.' }, { status: 401 });
  const db = getDb(context.cloudflare.env);
  const profile = await db
    .prepare(slug
      ? 'SELECT user_id,slug,display_name FROM profiles WHERE slug=?'
      : 'SELECT user_id,slug,display_name FROM profiles WHERE user_id=?')
    .bind(slug || user!.userId)
    .first<Record<string, string>>();
  if (slug && !profile) return Response.json({ error: 'Este perfil no existe.' }, { status: 404 });
  const row = await db
    .prepare('SELECT movies_json,review_title,review_markdown FROM movie_fives WHERE user_id=?')
    .bind(profile?.user_id || user!.userId)
    .first<Record<string, string>>();
  return Response.json({
    movies: row ? JSON.parse(row.movies_json) : [],
    reviewTitle: row?.review_title || '',
    reviewMarkdown: row?.review_markdown || '',
    displayName: profile?.display_name || user?.displayName || '',
    slug: profile?.slug || '',
  }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function action({ request, context }: ActionFunctionArgs) {
  if (request.method !== 'PUT') return new Response('Method not allowed', { status: 405 });
  const user = getChatGPTUser(request);
  if (!user) return Response.json({ error: 'Inicia sesión.' }, { status: 401 });
  let data: any;
  try {
    data = await request.json();
  } catch {
    return Response.json({ error: 'Datos inválidos.' }, { status: 400 });
  }
  if (
    !data || !Array.isArray(data.movies) || data.movies.length !== 5 ||
    data.movies.some((id: unknown) => !Number.isSafeInteger(id) || Number(id) <= 0) ||
    new Set(data.movies).size !== 5 || typeof data.reviewTitle !== 'string' ||
    typeof data.reviewMarkdown !== 'string' || data.reviewTitle.length > 160 ||
    data.reviewMarkdown.length > 20000
  )
    return Response.json({ error: 'Selecciona cinco películas distintas y revisa la reseña.' }, { status: 400 });
  try {
    await getDb(context.cloudflare.env)
      .prepare('INSERT INTO movie_fives (user_id,movies_json,review_title,review_markdown,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET movies_json=excluded.movies_json,review_title=excluded.review_title,review_markdown=excluded.review_markdown,updated_at=excluded.updated_at')
      .bind(user.userId, JSON.stringify(data.movies), data.reviewTitle, data.reviewMarkdown, Date.now())
      .run();
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'No se pudo guardar. Tus cambios siguen en el editor.' }, { status: 500 });
  }
}
