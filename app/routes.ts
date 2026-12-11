import { index, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('./routes/home.tsx'),
  route('bienvenida', './routes/welcome.tsx'),
  route('editor', './routes/editor.tsx'),
  route('editor/movies', './routes/movies-editor.tsx'),
  route('movies', './routes/movies.tsx'),
  route('u/:slug', './routes/public-profile.tsx'),
  route('u/:slug/movies', './routes/public-movies.tsx'),
  route('admin', './routes/admin.tsx'),
  route('local-session', './routes/local-session.ts'),
  route('api/profile', './routes/api.profile.ts'),
  route('api/movie-five', './routes/api.movie-five.ts'),
  route('api/games', './routes/api.games.ts'),
  route('api/movies', './routes/api.movies.ts'),
] satisfies RouteConfig;
