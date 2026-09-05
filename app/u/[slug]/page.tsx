import { Star } from 'lucide-react';
import { getDb } from '../../../db';
import Review from '../../Review';
import { GameBanner } from '../../FavoriteBanner';
import SiteNav from '../../SiteNav';
import MovieFive from '../../movies/MovieFive';

export const dynamic = 'force-dynamic';
const art = (id: number) =>
  `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900_2x.jpg`;

export default async function PublicProfile({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await getDb()
    .prepare(
      'SELECT slug,display_name,bio,featured_app_id,trailer_url,games_json,review_title,review_markdown FROM profiles WHERE slug=?',
    )
    .bind(slug)
    .first<Record<string, unknown>>();
  if (!profile)
    return (
      <main className="profile-missing">
        <a className="brand" href="/">
          <span>MY</span>FIVE<i>.</i>
        </a>
        <h1>Este Five todavía no existe.</h1>
        <a href="/editor">CREAR MI PERFIL →</a>
      </main>
    );
  const games = JSON.parse(String(profile.games_json)) as number[];
  return (
    <main className="public-profile">
      <SiteNav
        category="profile"
        slug={slug}
        displayName={String(profile.display_name)}
      />
      <section className="profile-intro">
        <p className="kicker">MY FIVE DE</p>
        <h1>{String(profile.display_name)}</h1>
        <p>{String(profile.bio)}</p>
      </section>
      <section id="games" aria-label="Top 5 de juegos">
        {games[0] && (
          <GameBanner
            id={games[0]}
            description={String(profile.bio)}
            trailerUrl={
              Number(profile.featured_app_id) === games[0]
                ? String(profile.trailer_url)
                : ''
            }
          />
        )}
        <section className="public-five four-grid">
          {games.slice(1).map((id, i) => (
            <article key={id}>
              <img src={art(id)} alt={`Juego número ${i + 2}`} />
              <span>0{i + 2}</span>
            </article>
          ))}
        </section>
        <section id="game-review" className="public-review">
          <aside>
            <p className="kicker">RESEÑA DESTACADA</p>
            <h2>{String(profile.review_title)}</h2>
            <div>
              <Star fill="currentColor" /> FAVORITO PERSONAL
            </div>
          </aside>
          <article>
            <Review markdown={String(profile.review_markdown)} />
          </article>
        </section>
      </section>
      <section id="movies" aria-label="Top 5 de películas">
        <MovieFive slug={slug} embedded />
      </section>
    </main>
  );
}
