'use client';
import { useEffect, useRef, useState } from 'react';
import GamePicker from '../editor/GamePicker';
import Review from '../Review';
import FavoriteBanner from '../FavoriteBanner';
import SiteNav from '../SiteNav';

type Five = {
  movies: number[];
  reviewTitle: string;
  reviewMarkdown: string;
  displayName: string;
  slug: string;
};
type Movie = {
  id: number;
  name: string;
  image: string;
  year: string;
  backdrop?: string;
  trailerUrl?: string;
};
export default function MovieFive({
  editing = false,
  slug,
  embedded = false,
}: {
  editing?: boolean;
  slug?: string;
  embedded?: boolean;
}) {
  const [data, setData] = useState<Five | null>(null);
  const [details, setDetails] = useState<Record<number, Movie>>({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [catalogError, setCatalogError] = useState('');
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/movie-five${slug ? `?slug=${encodeURIComponent(slug)}` : ''}`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        const body = (await response.json()) as Five & { error?: string };
        if (!response.ok) throw new Error(body.error);
        setData(body);
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setMessage(
            e.message || 'No se pudo cargar. Recarga para intentarlo de nuevo.',
          );
      });
    fetch('/api/movies?status=1', { signal: controller.signal })
      .then(async (r) => {
        if (r.ok)
          setConfigured(
            ((await r.json()) as { configured: boolean }).configured,
          );
      })
      .catch(() => {});
    return () => controller.abort();
  }, [slug]);
  const ids = data?.movies.join(',') || '';
  useEffect(() => {
    if (editing || !ids) return;
    const controller = new AbortController();
    for (const id of ids.split(','))
      fetch(`/api/movies?id=${id}`, { signal: controller.signal })
        .then(async (r) => {
          const body = (await r.json()) as { games: Movie[]; error?: string };
          if (!r.ok) throw new Error(body.error);
          if (body.games[0])
            setDetails((old) => ({ ...old, [id]: body.games[0] }));
        })
        .catch((e) => {
          if (!controller.signal.aborted)
            setCatalogError(e.message || 'No se pudieron cargar los carteles.');
        });
    return () => controller.abort();
  }, [ids, editing]);
  const save = async () => {
    if (!data || saving) return;
    setSaving(true);
    setMessage('Guardando…');
    try {
      const response = await fetch('/api/movie-five', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error);
      setMessage('Películas guardadas. Tu selección de juegos no ha cambiado.');
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : 'No se pudo guardar. Inténtalo de nuevo.',
      );
    } finally {
      setSaving(false);
    }
  };
  const format = (before: string, after = before) => {
    if (!data || !textarea.current) return;
    const { selectionStart: start, selectionEnd: end } = textarea.current;
    setData({
      ...data,
      reviewMarkdown:
        data.reviewMarkdown.slice(0, start) +
        before +
        data.reviewMarkdown.slice(start, end) +
        after +
        data.reviewMarkdown.slice(end),
    });
  };
  return (
    <div className={`movie-page ${embedded ? 'embedded-five' : ''}`}>
      {!embedded && (
        <SiteNav
          category="movies"
          slug={slug}
          profileSlug={data?.slug}
          editing={editing}
          displayName={data?.displayName}
        />
      )}
      {!editing && !!data?.movies.length && (
        <FavoriteBanner
          key={data.movies[0]}
          category="PELÍCULAS"
          trailerUrl={details[data.movies[0]]?.trailerUrl}
          title={details[data.movies[0]]?.name || 'Mi favorito #1'}
          image={
            details[data.movies[0]]?.backdrop ||
            details[data.movies[0]]?.image ||
            ''
          }
          href={`https://www.themoviedb.org/movie/${data.movies[0]}`}
        />
      )}
      <section className="content-section">
        <p className="kicker">
          MY FIVE · PELÍCULAS{data?.displayName ? ` · ${data.displayName}` : ''}
        </p>
        <h1>
          {editing
            ? 'Edita tus cinco películas.'
            : 'Cinco películas que se quedan.'}
        </h1>
        {configured === false && (
          <p className="movie-notice" role="status">
            La conexión con TMDB está pendiente. Falta configurar el token del
            sitio.
          </p>
        )}
        {message && (
          <p className="movie-notice" role="status">
            {message}
          </p>
        )}
        {catalogError && <p role="status">{catalogError}</p>}
        {!data ? (
          <p>{message ? 'Vuelve a cargar la página.' : 'Cargando tu Five…'}</p>
        ) : editing ? (
          <>
            <div className="editor-card">
              <p>
                Busca por título, elige cinco películas distintas y guarda tu
                selección. El puesto 01 será el banner; los puestos 02 al 05
                aparecerán debajo.
              </p>
              <div className="five-editor">
                {Array.from({ length: 5 }, (_, i) => (
                  <GamePicker
                    key={i}
                    category="movies"
                    id={data.movies[i] || 0}
                    label={i === 0 ? '01 · BANNER' : `0${i + 1}`}
                    onChange={(id) => {
                      const movies = Array.from(
                        { length: 5 },
                        (_, n) => data.movies[n] || 0,
                      );
                      movies[i] = id;
                      setData({ ...data, movies });
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="editor-card">
              <h2>Tu reseña de cine</h2>
              <label>
                TÍTULO
                <input
                  maxLength={160}
                  value={data.reviewTitle}
                  onChange={(e) =>
                    setData({ ...data, reviewTitle: e.target.value })
                  }
                />
              </label>
              <div className="editor-toolbar">
                <button onClick={() => format('**')} aria-label="Negrita">
                  <strong>B</strong>
                </button>
                <button onClick={() => format('*')} aria-label="Cursiva">
                  <em>I</em>
                </button>
                <button onClick={() => format('\n## ', '')}>Título</button>
                <button onClick={() => format('\n> ', '')}>Cita</button>
              </div>
              <textarea
                aria-label="Reseña de películas"
                ref={textarea}
                className="blog-editor"
                maxLength={20000}
                value={data.reviewMarkdown}
                placeholder="¿Por qué estas películas?"
                onChange={(e) =>
                  setData({ ...data, reviewMarkdown: e.target.value })
                }
              />
              <button className="play-button" disabled={saving} onClick={save}>
                {saving ? 'GUARDANDO…' : 'GUARDAR PELÍCULAS'}
              </button>
            </div>
          </>
        ) : (
          <>
            {!data.movies.length ? (
              <div className="editor-card">
                <h2>Este Five aún está por elegir.</h2>
                {!slug && <a href="/editor/movies">ELEGIR MIS PELÍCULAS →</a>}
              </div>
            ) : (
              <div className="game-grid four-grid">
                {data.movies.slice(1).map((id, index) => {
                  const i = index + 1;
                  const movie = details[id];
                  return (
                    <article className="game-card" key={i}>
                      <a
                        className="game-cover"
                        href={`https://www.themoviedb.org/movie/${id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {movie?.image ? (
                          <img
                            src={movie.image}
                            alt={`Cartel de ${movie.name}`}
                            onError={(e) => {
                              e.currentTarget.style.visibility = 'hidden';
                            }}
                          />
                        ) : (
                          <div className="movie-no-poster">
                            {movie
                              ? 'Sin cartel disponible'
                              : 'Cargando cartel…'}
                          </div>
                        )}
                        <span className="rank">0{i + 1}</span>
                        <div className="cover-title">
                          {movie?.name || `Película #${i + 1}`}
                        </div>
                      </a>
                      <div className="card-meta">
                        <div>
                          <h3>{movie?.name || `Película #${i + 1}`}</h3>
                          <p>{movie?.year || 'PELÍCULA'}</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            {data.reviewMarkdown && (
              <section id="movie-review" className="forum-section">
                <h2>{data.reviewTitle || 'Mi reseña de cine'}</h2>
                <article className="full-review">
                  <Review markdown={data.reviewMarkdown} />
                </article>
              </section>
            )}
            {!slug && data.slug && (
              <a
                className="movie-profile-link"
                href={`/u/${encodeURIComponent(data.slug)}/movies`}
              >
                ABRIR MI PERFIL DE PELÍCULAS PARA COMPARTIR →
              </a>
            )}
          </>
        )}
        <section className="tmdb-credit" aria-label="Créditos">
          <h2>Créditos</h2>
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
            <img
              width="100"
              alt="TMDB"
              src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
            />
          </a>
          <p>
            This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </p>
        </section>
      </section>
    </div>
  );
}
