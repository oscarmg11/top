import { getChatGPTUser } from '../../chatgpt-auth';
import { steamTrailer } from '../../../lib/trailers';

export async function GET(request: Request) {
  if (!(await getChatGPTUser()))
    return Response.json(
      { error: 'Inicia sesión para buscar juegos.' },
      { status: 401 },
    );
  const params = new URL(request.url).searchParams;
  const id = params.get('id');
  const q = (params.get('q') ?? '').trim();
  if (id ? !/^[1-9]\d{0,9}$/.test(id) : q.length < 2 || q.length > 80) {
    return Response.json(
      { error: 'Escribe entre 2 y 80 caracteres.' },
      { status: 400 },
    );
  }
  const url = new URL(
    id
      ? 'https://store.steampowered.com/api/appdetails'
      : 'https://store.steampowered.com/api/storesearch/',
  );
  url.search = new URLSearchParams({
    l: 'spanish',
    cc: 'MX',
    ...(id ? { appids: id } : { term: q }),
  }).toString();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Steam unavailable');
    const body = (await response.json()) as any;
    const items = id
      ? body[id]?.success
        ? [{ ...body[id].data, id: Number(id) }]
        : []
      : body.items;
    if (!Array.isArray(items)) throw new Error('Invalid response');
    const games = items
      .filter(
        (item: any) =>
          Number.isSafeInteger(item.id) &&
          item.id > 0 &&
          typeof item.name === 'string' &&
          (!item.type ||
            item.type === 'app' ||
            item.type === 'game' ||
            item.type === 'dlc'),
      )
      .slice(0, 12)
      .map((item: any) => {
        const image = item.tiny_image || item.header_image || '';
        return {
          id: item.id,
          name: item.name.slice(0, 200),
          trailerUrl: steamTrailer(item.movies),
          image: /^https:\/\/[^/]+\.steamstatic\.com\//.test(image)
            ? image
            : '',
        };
      });
    return Response.json({ games });
  } catch {
    return Response.json(
      { error: 'Steam no responde. Intenta buscar de nuevo en unos momentos.' },
      { status: 502 },
    );
  }
}
