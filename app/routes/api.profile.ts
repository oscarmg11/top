import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { getDb } from '../../db';
import { getChatGPTUser } from '../chatgpt-auth';

const defaults = {
  slug: '',
  displayName: '',
  bio: '',
  featuredAppId: 1086940,
  trailerUrl: '',
  games: [1086940, 1245620, 1145360, 367520, 413150],
  reviewTitle: '',
  reviewMarkdown: '',
};

export async function loader({ request, context }: LoaderFunctionArgs) {
  const user = getChatGPTUser(request);
  if (!user) return Response.json({ error: 'Necesitas iniciar sesión.' }, { status: 401 });
  const row = await getDb(context.cloudflare.env)
    .prepare('SELECT slug, display_name, bio, featured_app_id, trailer_url, games_json, review_title, review_markdown FROM profiles WHERE user_id = ?')
    .bind(user.userId)
    .first<Record<string, unknown>>();
  if (!row)
    return Response.json({ ...defaults, slug: user.userId.slice(0, 12), displayName: user.displayName });
  const games = JSON.parse(String(row.games_json)) as number[];
  return Response.json({
    slug: row.slug,
    displayName: row.display_name,
    bio: row.bio,
    featuredAppId: games[0],
    trailerUrl: Number(row.featured_app_id) === games[0] ? row.trailer_url : '',
    games,
    reviewTitle: row.review_title,
    reviewMarkdown: row.review_markdown,
  });
}

export async function action({ request, context }: ActionFunctionArgs) {
  if (request.method !== 'PUT') return new Response('Method not allowed', { status: 405 });
  const user = getChatGPTUser(request);
  if (!user) return Response.json({ error: 'Necesitas iniciar sesión.' }, { status: 401 });
  const data = (await request.json()) as typeof defaults;
  const slug = String(data.slug).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32);
  const games = Array.isArray(data.games) ? data.games.map(Number).filter(Number.isInteger).slice(0, 5) : [];
  if (!slug || games.length !== 5 || !String(data.displayName).trim())
    return Response.json({ error: 'Revisa el nombre, usuario y los cinco juegos.' }, { status: 400 });
  try {
    await getDb(context.cloudflare.env)
      .prepare('INSERT INTO profiles (user_id,slug,display_name,bio,featured_app_id,trailer_url,games_json,review_title,review_markdown,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET slug=excluded.slug,display_name=excluded.display_name,bio=excluded.bio,featured_app_id=excluded.featured_app_id,trailer_url=excluded.trailer_url,games_json=excluded.games_json,review_title=excluded.review_title,review_markdown=excluded.review_markdown,updated_at=excluded.updated_at')
      .bind(
        user.userId,
        slug,
        String(data.displayName).slice(0, 80),
        String(data.bio).slice(0, 300),
        games[0],
        Number(data.featuredAppId) === games[0] ? String(data.trailerUrl).slice(0, 500) : '',
        JSON.stringify(games),
        String(data.reviewTitle).slice(0, 160),
        String(data.reviewMarkdown).slice(0, 20000),
        Date.now(),
      )
      .run();
    return Response.json({ ok: true, slug });
  } catch {
    return Response.json({ error: 'Ese nombre de perfil ya está ocupado.' }, { status: 409 });
  }
}
