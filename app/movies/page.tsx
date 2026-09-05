import MovieFive from './MovieFive';
import { requireChatGPTUser } from '../chatgpt-auth';
export const dynamic = 'force-dynamic';
export default async function MoviesPage() {
  await requireChatGPTUser('/movies');
  return <MovieFive />;
}
