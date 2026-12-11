import { useParams } from 'react-router';
import MovieFive from '../movies/MovieFive';

export default function PublicMoviesPage() {
  const { slug = '' } = useParams();
  return <MovieFive slug={slug} />;
}
