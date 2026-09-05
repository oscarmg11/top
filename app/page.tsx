'use client';

import { useEffect, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import Review from './Review';
import FavoriteBanner from './FavoriteBanner';
import SiteNav from './SiteNav';
import Welcome from './Welcome';

type Profile = {
  slug: string;
  displayName: string;
  bio: string;
  featuredAppId: number;
  trailerUrl: string;
  games: number[];
  reviewTitle: string;
  reviewMarkdown: string;
};
type Game = { id: number; name: string; image: string; trailerUrl?: string };
const steamArt = (id: number, asset = 'library_600x900_2x.jpg') =>
  `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${id}/${asset}`;

export default function Home() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [details, setDetails] = useState<Record<number, Game>>({});
  const [error, setError] = useState('');
  const [shared, setShared] = useState(false);
  const [shareError, setShareError] = useState('');
  const [signedOut, setSignedOut] = useState(false);
  useEffect(() => {
    let controller: AbortController;
    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      const signal = controller.signal;
      try {
        const response = await fetch('/api/profile', {
          cache: 'no-store',
          signal,
        });
        if (response.status === 401) {
          if (!signal.aborted) setSignedOut(true);
          return;
        }
        if (!response.ok)
          throw new Error(
            response.status === 401
              ? 'Inicia sesión para ver tu Five.'
              : 'No se pudo cargar tu perfil. Recarga para intentarlo de nuevo.',
          );
        const next = (await response.json()) as Profile;
        if (!signal.aborted) {
          setProfile(next);
          setSignedOut(false);
          setError('');
        }
      } catch (e) {
        if (!signal.aborted)
          setError(
            e instanceof Error ? e.message : 'No se pudo cargar tu perfil.',
          );
      }
    };
    void load();
    const visible = () => {
      if (document.visibilityState === 'visible') void load();
    };
    window.addEventListener('pageshow', load);
    document.addEventListener('visibilitychange', visible);
    return () => {
      controller?.abort();
      window.removeEventListener('pageshow', load);
      document.removeEventListener('visibilitychange', visible);
    };
  }, []);
  const ids = profile ? [...new Set(profile.games)].join(',') : '';
  useEffect(() => {
    if (!ids) return;
    const controller = new AbortController();
    for (const id of ids.split(',')) {
      fetch(`/api/games?id=${id}`, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) return;
          const body = (await response.json()) as { games: Game[] };
          const game = body.games[0];
          if (game && !controller.signal.aborted)
            setDetails((old) => ({ ...old, [game.id]: game }));
        })
        .catch(() => {});
    }
    return () => controller.abort();
  }, [ids]);
  const share = async () => {
    if (!profile) return;
    try {
      await navigator.clipboard.writeText(
        new URL(`/u/${profile.slug}`, window.location.origin).href,
      );
      setShared(true);
      setShareError('');
      window.setTimeout(() => setShared(false), 1800);
    } catch {
      setShareError(
        'No se pudo copiar. Abre Vista previa en el editor y copia su dirección.',
      );
    }
  };
  const firstId = profile?.games[0];
  const featured = firstId ? details[firstId] : undefined;
  if (signedOut) return <Welcome />;
  return (
    <main id="top">
      <SiteNav displayName={profile?.displayName} profileSlug={profile?.slug} />
      {error && !signedOut && (
        <div className="content-section" role="alert">
          <p>{error}</p>
          <a href="/editor">ABRIR MI PERFIL →</a>
        </div>
      )}
      {!profile ? (
        <section className="content-section">
          <h1>Mi Five.</h1>
          <p role="status">
            {error ? 'Tu selección sigue guardada.' : 'Cargando tu selección…'}
          </p>
        </section>
      ) : (
        <>
          {firstId && (
            <FavoriteBanner
              key={firstId}
              category="JUEGOS"
              title={featured?.name || 'Mi favorito #1'}
              image={steamArt(firstId, 'library_hero.jpg')}
              description={profile.bio}
              trailerUrl={profile.trailerUrl || featured?.trailerUrl}
              href={`https://store.steampowered.com/app/${firstId}`}
            />
          )}
          <section id="top5" className="content-section">
            <div className="section-heading">
              <div>
                <p className="kicker">MI SELECCIÓN PERSONAL</p>
                <h2>Los cinco que se quedaron conmigo.</h2>
              </div>
              <button onClick={share} className="share-button" type="button">
                {shared ? <Check size={16} /> : <Share2 size={16} />}
                {shared ? 'ENLACE COPIADO' : 'COMPARTIR MI FIVE'}
              </button>
            </div>
            {shareError && <p role="status">{shareError}</p>}
            <div className="game-grid four-grid">
              {profile.games.slice(1).map((id, index) => {
                const i = index + 1;
                const name = details[id]?.name || `Mi favorito #${i + 1}`;
                return (
                  <article className="game-card" key={i}>
                    <a
                      className="game-cover"
                      href={`https://store.steampowered.com/app/${id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        key={id}
                        src={steamArt(id)}
                        alt={`Portada de ${name}`}
                        onError={(event) => {
                          const fallback = details[id]?.image;
                          if (fallback && event.currentTarget.src !== fallback)
                            event.currentTarget.src = fallback;
                        }}
                      />
                      <span className="rank">0{i + 1}</span>
                      <div className="cover-title">{name}</div>
                    </a>
                    <div className="card-meta">
                      <div>
                        <h3>{name}</h3>
                        <p>STEAM</p>
                      </div>
                      <a
                        href={`https://store.steampowered.com/app/${id}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Ver ${name}`}
                      >
                        ↗
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          <section id="resenas" className="review-section">
            <div>
              <p className="kicker">MI RESEÑA</p>
              <h2>
                {profile.reviewTitle || 'Todavía no has escrito una reseña.'}
              </h2>
            </div>
            <div className="review-body">
              <a href={profile.reviewMarkdown ? '#foro' : '/editor#resena'}>
                {profile.reviewMarkdown
                  ? 'LEER RESEÑA COMPLETA'
                  : 'ESCRIBIR MI RESEÑA'}{' '}
                <span>→</span>
              </a>
            </div>
          </section>
          {profile.reviewMarkdown && (
            <section id="foro" className="forum-section">
              <header>
                <p className="kicker">RESEÑA COMPLETA</p>
                <h2>{profile.reviewTitle || 'Mi reseña'}</h2>
                <div className="thread-meta">
                  <span>{profile.displayName}</span>
                </div>
              </header>
              <article className="full-review">
                <Review markdown={profile.reviewMarkdown} />
              </article>
            </section>
          )}
          <footer>
            <a className="brand" href="#top">
              <span>MY</span>FIVE<i>.</i>
            </a>
            <p>CINCO FAVORITOS. UNA HISTORIA PERSONAL.</p>
            <p>{profile.displayName}</p>
          </footer>
        </>
      )}
    </main>
  );
}
