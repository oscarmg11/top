import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import ts from 'typescript';

const db = new DatabaseSync(':memory:');
for (const file of (await readdir(new URL('../drizzle/', import.meta.url)))
  .filter((f) => f.endsWith('.sql'))
  .sort())
  db.exec(
    await readFile(new URL(`../drizzle/${file}`, import.meta.url), 'utf8'),
  );
db.prepare(
  'INSERT INTO profiles (user_id,slug,display_name,games_json,updated_at) VALUES (?,?,?,?,?)',
).run('alice', 'alice', 'Alice', '[10,20,30,40,50]', 1);
globalThis.testUser = { userId: 'alice', displayName: 'Alice' };
globalThis.testEnv = {};
globalThis.testDb = {
  prepare(sql) {
    return {
      bind(...args) {
        const statement = db.prepare(sql);
        return {
          first: async () => statement.get(...args) || null,
          run: async () => statement.run(...args),
        };
      },
    };
  },
};
const trailersUrl =
  'data:text/javascript;base64,' +
  Buffer.from(
    ts.transpileModule(
      await readFile(new URL('../lib/trailers.ts', import.meta.url), 'utf8'),
      {
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
  ).toString('base64');
async function load(file) {
  const source = (await readFile(new URL(file, import.meta.url), 'utf8'))
    .replace(
      "import { movieTrailer } from '../../../lib/trailers';",
      `import { movieTrailer } from '${trailersUrl}';`,
    )
    .replace(
      "import { env } from 'cloudflare:workers';",
      'const env = globalThis.testEnv;',
    )
    .replace(
      "import { getChatGPTUser } from '../../chatgpt-auth';",
      'const getChatGPTUser = async () => globalThis.testUser;',
    )
    .replace(
      "import { getDb } from '../../../db';",
      'const getDb = () => globalThis.testDb;',
    );
  return import(
    'data:text/javascript;base64,' +
      Buffer.from(
        ts.transpileModule(source, {
          compilerOptions: {
            module: ts.ModuleKind.ESNext,
            target: ts.ScriptTarget.ES2022,
          },
        }).outputText,
      ).toString('base64')
  );
}
const five = await load('../app/api/movie-five/route.ts');
const catalog = await load('../app/api/movies/route.ts');
const { movieTrailer } = await import(trailersUrl);
assert.equal(
  movieTrailer([
    { site: 'YouTube', type: 'Trailer', official: false, key: 'XuCfkgaaa08' },
  ]),
  '',
);
assert.equal(
  movieTrailer([
    { site: 'YouTube', type: 'Trailer', official: true, key: 'bad' },
  ]),
  '',
);
const req = (q) => new Request('https://myfive.test/api/movies?' + q);
const save = (movies) =>
  five.PUT(
    new Request('https://myfive.test/api/movie-five', {
      method: 'PUT',
      body: JSON.stringify({
        movies,
        reviewTitle: 'Cine',
        reviewMarkdown: '**Mi reseña**',
      }),
    }),
  );
assert.equal((await catalog.GET(req('q=matrix'))).status, 503);
assert.equal((await catalog.GET(req('q=a'))).status, 400);
assert.equal((await save([1, 2, 3, 4, 4])).status, 400);
assert.equal((await save([1, 2, 3, 4, 5])).status, 200);
assert.equal(
  db.prepare('SELECT games_json FROM profiles WHERE user_id=?').get('alice')
    .games_json,
  '[10,20,30,40,50]',
);
assert.deepEqual(
  (await (await five.GET(req(''))).json()).movies,
  [1, 2, 3, 4, 5],
);
globalThis.testUser = { userId: 'bob', displayName: 'Bob' };
assert.deepEqual((await (await five.GET(req(''))).json()).movies, []);
globalThis.testUser = null;
assert.equal((await save([1, 2, 3, 4, 5])).status, 401);
assert.deepEqual(
  (await (await five.GET(req('slug=alice'))).json()).movies,
  [1, 2, 3, 4, 5],
);
assert.equal((await catalog.GET(req('q=matrix'))).status, 401);
globalThis.testUser = { userId: 'alice' };
globalThis.testEnv.TMDB_READ_ACCESS_TOKEN = 'test-only';
globalThis.fetch = async (url, options) => {
  assert.equal(url.origin, 'https://api.themoviedb.org');
  assert.equal(options.headers.Authorization, 'Bearer test-only');
  assert.ok(!url.href.includes('test-only'));
  return Response.json({
    results: [
      {
        id: 1,
        title: 'Matrix',
        release_date: '1999-03-31',
        poster_path: '/poster.jpg',
      },
      { id: 2, title: 'Sin cartel', poster_path: null },
    ],
  });
};
const result = await (await catalog.GET(req('q=matrix'))).json();
assert.equal(
  result.games[0].image,
  'https://image.tmdb.org/t/p/w500/poster.jpg',
);
assert.equal(result.games[0].year, '1999');
assert.equal(result.games[1].image, '');
assert.ok(!JSON.stringify(result).includes('test-only'));
globalThis.fetch = async () =>
  Response.json({
    id: 1,
    title: 'Matrix',
    backdrop_path: '/wide.jpg',
    poster_path: '/poster.jpg',
  });
assert.equal(
  (await (await catalog.GET(req('id=1'))).json()).games[0].backdrop,
  'https://image.tmdb.org/t/p/w1280/wide.jpg',
);
const profile = await load('../app/api/profile/route.ts');
db.prepare(
  'UPDATE profiles SET featured_app_id=99,trailer_url=? WHERE user_id=?',
).run('https://youtu.be/XuCfkgaaa08', 'alice');
const previous = await (await profile.GET()).json();
assert.equal(previous.featuredAppId, 10);
assert.equal(previous.trailerUrl, '');
assert.equal(
  (
    await profile.PUT(
      new Request('https://myfive.test/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          ...previous,
          featuredAppId: 10,
          trailerUrl: 'https://youtu.be/XuCfkgaaa08',
        }),
      }),
    )
  ).status,
  200,
);
assert.equal(
  (await (await profile.GET()).json()).trailerUrl,
  'https://youtu.be/XuCfkgaaa08',
);
assert.deepEqual(
  (await (await five.GET(req(''))).json()).movies,
  [1, 2, 3, 4, 5],
);
const languages = [];
globalThis.fetch = async (url) => {
  const parsed = new URL(url);
  languages.push(parsed.searchParams.get('language'));
  return Response.json(
    parsed.pathname.endsWith('/videos')
      ? {
          results:
            parsed.searchParams.get('language') === 'en-US'
              ? [
                  {
                    site: 'YouTube',
                    type: 'Trailer',
                    official: true,
                    key: 'XuCfkgaaa08',
                  },
                ]
              : [],
        }
      : { id: 1, title: 'Matrix', videos: { results: [] } },
  );
};
assert.equal(
  (await (await catalog.GET(req('id=1'))).json()).games[0].trailerUrl,
  'https://www.youtube.com/watch?v=XuCfkgaaa08',
);
assert.deepEqual(languages, ['es-MX', 'es-ES', 'en-US']);
db.close();
console.log(
  'Movies: migration, separate saved lists, ownership, validation, TMDB mapping and secret isolation passed.',
);
