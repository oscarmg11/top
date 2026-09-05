'use client';
import { useEffect, useRef, useState } from 'react';
import { youtubeEmbed } from '../lib/youtube';
import { steamVideo } from '../lib/trailers';

function SteamVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let stopped = false;
    let destroy = () => {};
    const play = () => {
      void video.play().catch(() => {
        if (!stopped) setFailed(true);
      });
    };
    if (
      !new URL(src).pathname.endsWith('.m3u8') ||
      video.canPlayType('application/vnd.apple.mpegurl')
    ) {
      video.src = src;
      play();
    } else {
      void import('hls.js')
        .then(({ default: Hls }) => {
          if (stopped) return;
          if (!Hls.isSupported()) {
            setFailed(true);
            return;
          }
          const hls = new Hls({ maxBufferLength: 15 });
          destroy = () => hls.destroy();
          hls.on(Hls.Events.MANIFEST_PARSED, play);
          hls.on(Hls.Events.ERROR, (_, data) => {
            if (data.fatal) {
              setFailed(true);
              hls.destroy();
            }
          });
          hls.loadSource(src);
          hls.attachMedia(video);
        })
        .catch(() => {
          if (!stopped) setFailed(true);
        });
    }
    return () => {
      stopped = true;
      destroy();
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [src]);
  return (
    <video
      ref={ref}
      muted
      playsInline
      loop
      autoPlay
      tabIndex={-1}
      style={{ visibility: failed ? 'hidden' : undefined }}
      onError={() => setFailed(true)}
    />
  );
}

type Props = {
  title: string;
  category: string;
  image: string;
  trailerUrl?: string;
  description?: string;
  href?: string;
};
export default function FavoriteBanner({
  title,
  category,
  image,
  trailerUrl = '',
  description,
  href,
}: Props) {
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const embed = youtubeEmbed(trailerUrl);
  const video = steamVideo(trailerUrl);
  useEffect(() => {
    setPlaying(false);
    if (!hovered || (!embed && !video)) return;
    const timer = window.setTimeout(() => setPlaying(true), 1500);
    const stop = () => {
      window.clearTimeout(timer);
      setHovered(false);
      setPlaying(false);
    };
    window.addEventListener('blur', stop);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('blur', stop);
    };
  }, [hovered, embed, video, image]);
  return (
    <section
      className="hero favorite-banner"
      aria-label={`Número 1: ${title}`}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={() => {
        setHovered(false);
        setPlaying(false);
      }}
      style={
        { '--hero': image ? `url("${image}")` : 'none' } as React.CSSProperties
      }
    >
      <div className="hero-art" aria-hidden="true" />
      {playing && embed && (
        <div className="hero-video-background" aria-hidden="true">
          <iframe
            src={`${embed}&mute=1&controls=0&disablekb=1&fs=0`}
            title="Tráiler de fondo"
            tabIndex={-1}
            allow="autoplay; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      )}
      {playing && video && (
        <div className="hero-video-background" aria-hidden="true">
          <SteamVideo key={video} src={video} />
        </div>
      )}
      <div className="hero-shade" />
      <div className="hero-content">
        <p className="eyebrow">
          <span /> 01 · MI FAVORITO · {category}
        </p>
        <h1>{title}</h1>
        {description && <p className="hero-copy">{description}</p>}
        {embed || video ? (
          <p className="trailer-hover-hint">
            Mantén el cursor aquí 1.5 segundos para ver el tráiler.
          </p>
        ) : (
          href && (
            <a
              className="play-button"
              href={href}
              target="_blank"
              rel="noreferrer"
            >
              VER {category === 'JUEGOS' ? 'EN STEAM' : 'EN TMDB'} ↗
            </a>
          )
        )}
      </div>
    </section>
  );
}

export function GameBanner({
  id,
  trailerUrl,
  description,
}: {
  id: number;
  trailerUrl?: string;
  description?: string;
}) {
  const [game, setGame] = useState<{ name: string; trailerUrl?: string }>({
    name: 'Mi favorito #1',
  });
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/games?id=${id}`, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) return;
        const body = (await r.json()) as {
          games: { name: string; trailerUrl?: string }[];
        };
        if (body.games[0] && !controller.signal.aborted) setGame(body.games[0]);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [id]);
  return (
    <FavoriteBanner
      key={id}
      category="JUEGOS"
      title={game.name}
      description={description}
      trailerUrl={trailerUrl || game.trailerUrl}
      image={`https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${id}/library_hero.jpg`}
      href={`https://store.steampowered.com/app/${id}`}
    />
  );
}
