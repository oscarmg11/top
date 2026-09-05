import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '../../chatgpt-auth';
import { movieTrailer } from '../../../lib/trailers';

export async function GET(request: Request) {
  if (!(await getChatGPTUser()))
    return Response.json(
      { error: 'Inicia sesión para buscar películas.' },
      { status: 401 },
    );
  const params = new URL(request.url).searchParams;
  const id = params.get('id');
  const q = (params.get('q') || '').trim();
  if (params.has('status'))
    return Response.json({ configured: !!env.TMDB_READ_ACCESS_TOKEN });
  if (id ? !/^[1-9]\d{0,9}$/.test(id) : q.length < 2 || q.length > 80)
    return Response.json(
      { error: 'Escribe entre 2 y 80 caracteres.' },
      { status: 400 },
    );
  if (!env.TMDB_READ_ACCESS_TOKEN)
    return Response.json(
      {
        error:
          'Falta conectar TMDB. El administrador debe configurar el token.',
      },
      { status: 503 },
    );
  const url = new URL(
    id
      ? `https://api.themoviedb.org/3/movie/${id}`
      : 'https://api.themoviedb.org/3/search/movie',
  );
  url.search = new URLSearchParams({
    language: 'es-MX',
    include_adult: 'false',
    ...(id ? { append_to_response: 'videos' } : { query: q }),
  }).toString();
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${env.TMDB_READ_ACCESS_TOKEN}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok)
      return Response.json(
        {
          error:
            response.status === 401
              ? 'TMDB rechazó el token. Revisa su configuración.'
              : 'TMDB no está disponible. Inténtalo de nuevo.',
        },
        { status: 502 },
      );
    const body = (await response.json()) as any;
    let trailerUrl = id ? movieTrailer(body.videos?.results) : '';
    if (id && !trailerUrl) {
      // Missing trailers must not prevent posters and titles from loading.
      for (const language of ['es-ES', 'en-US']) {
        try {
          const videos = await fetch(
            `https://api.themoviedb.org/3/movie/${id}/videos?language=${language}`,
            {
              headers: {
                Authorization: `Bearer ${env.TMDB_READ_ACCESS_TOKEN}`,
              },
              signal: AbortSignal.timeout(4000),
            },
          );
          if (videos.ok)
            trailerUrl = movieTrailer(((await videos.json()) as any).results);
          if (trailerUrl) break;
        } catch {
          /* Keep the image if the video service is unavailable. */
        }
      }
    }
    const items = id ? [body] : body.results;
    if (!Array.isArray(items)) throw new Error();
    return Response.json({
      games: items
        .filter(
          (m: any) =>
            Number.isSafeInteger(m.id) &&
            m.id > 0 &&
            typeof m.title === 'string',
        )
        .slice(0, 12)
        .map((m: any) => ({
          id: m.id,
          name: m.title.slice(0, 200),
          trailerUrl,
          year: String(m.release_date || '').slice(0, 4),
          backdrop:
            typeof m.backdrop_path === 'string' &&
            /^\/[a-zA-Z0-9_.-]+$/.test(m.backdrop_path)
              ? `https://image.tmdb.org/t/p/w1280${m.backdrop_path}`
              : '',
          image:
            typeof m.poster_path === 'string' &&
            /^\/[a-zA-Z0-9_.-]+$/.test(m.poster_path)
              ? `https://image.tmdb.org/t/p/w500${m.poster_path}`
              : '',
        })),
    });
  } catch {
    return Response.json(
      { error: 'No se pudo consultar TMDB. Inténtalo de nuevo.' },
      { status: 502 },
    );
  }
}
