import { Star } from 'lucide-react';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { getDb } from '../../db';
import Review from '../Review';
import { GameBanner } from '../FavoriteBanner';
import SiteNav from '../SiteNav';
import MovieFive from '../movies/MovieFive';

type PublicProfileData = {
  slug: string;
  displayName: string;
  bio: string;
  featuredAppId: number;
  trailerUrl: string;
  games: number[];
  reviewTitle: string;
  reviewMarkdown: string;
} | null;

export async function loader({ params, context }: LoaderFunctionArgs): Promise<PublicProfileData> {
  const slug = params.slug || '';
  const profile = await getDb(context.cloudflare.env)
    .prepare('SELECT slug,display_name,bio,featured_app_id,trailer_url,games_json,review_title,review_markdown FROM profiles WHERE slug=?')
    .bind(slug)
    .first<Record<string, unknown>>();
  if (!profile) return null;
  return {
    slug: String(profile.slug),
    displayName: String(profile.display_name),
    bio: String(profile.bio),
    featuredAppId: Number(profile.featured_app_id),
    trailerUrl: String(profile.trailer_url),
    games: JSON.parse(String(profile.games_json)) as number[],
    reviewTitle: String(profile.review_title),
    reviewMarkdown: String(profile.review_markdown),
  };
}

const art = (id: number) =>
  `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900_2x.jpg`;

export default function PublicProfile() {
  const profile = useLoaderData<typeof loader>();
  if (!profile)
    return (
      <main className="profile-missing">
        <a className="brand" href="/"><span>MY</span>FIVE<i>.</i></a>
        <h1>Este Five todavía no existe.</h1>
        <a href="/editor">CREAR MI PERFIL →</a>
      </main>
    );
  return (
    <main className="public-profile">
      <SiteNav category="profile" slug={profile.slug} displayName={profile.displayName} />
      <section className="profile-intro">
        <p className="kicker">TOP DE</p>
        <h1>{profile.displayName}</h1>
        <p>{profile.bio}</p>
      </section>
      <section id="games" aria-label="Top 5 de juegos">
        {profile.games[0] && (
          <GameBanner
            id={profile.games[0]}
            description={profile.bio}
            trailerUrl={profile.featuredAppId === profile.games[0] ? profile.trailerUrl : ''}
          />
        )}
        <section className="public-five four-grid">
          {profile.games.slice(1).map((id, i) => (
            <article key={id}>
              <img src={art(id)} alt={`Juego número ${i + 2}`} />
              <span>0{i + 2}</span>
            </article>
          ))}
        </section>
        <section id="game-review" className="public-review">
          <aside>
            <p className="kicker">RESEÑA DESTACADA</p>
            <h2>{profile.reviewTitle}</h2>
            <div><Star fill="currentColor" /> FAVORITO PERSONAL</div>
          </aside>
          <article><Review markdown={profile.reviewMarkdown} /></article>
        </section>
      </section>
      <section id="movies" aria-label="Top 5 de películas">
        <MovieFive slug={profile.slug} embedded />
      </section>
    </main>
  );
}
