declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    STEAM_API_KEY?: string;
    TMDB_READ_ACCESS_TOKEN?: string;
  }
}
interface Env extends Cloudflare.Env {}
