import type { LoaderFunctionArgs } from 'react-router';
import { requireChatGPTUser } from '../chatgpt-auth';
import MovieFive from '../movies/MovieFive';

export function loader({ request }: LoaderFunctionArgs) {
  requireChatGPTUser(request);
  return null;
}

export default function MoviesEditorPage() {
  return <MovieFive editing />;
}
