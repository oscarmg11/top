import MovieFive from '../../movies/MovieFive';
import { requireChatGPTUser } from '../../chatgpt-auth';
export const dynamic = 'force-dynamic';
export default async function MoviesEditorPage() {
  await requireChatGPTUser('/editor/movies');
  return <MovieFive editing />;
}
