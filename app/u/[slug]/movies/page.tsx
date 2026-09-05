import MovieFive from '../../../movies/MovieFive';
export const dynamic = 'force-dynamic';
export default async function PublicMoviesPage({ params }: { params: Promise<{ slug: string }> }) {
  return <MovieFive slug={(await params).slug} />;
}
