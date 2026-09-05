import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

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
const source = (
  await readFile(new URL('../app/api/games/route.ts', import.meta.url), 'utf8')
)
  .replace(
    "import { steamTrailer } from '../../../lib/trailers';",
    `import { steamTrailer } from '${trailersUrl}';`,
  )
  .replace(
    "import { getChatGPTUser } from '../../chatgpt-auth';",
    'const getChatGPTUser = async () => globalThis.testSignedIn;',
  );
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
});
const { GET } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
);
const { steamVideo, steamTrailer } = await import(trailersUrl);
assert.equal(steamVideo('https://evil.test/fake.mp4'), '');
assert.equal(steamVideo('https://cdn.steamstatic.com.evil.test/fake.mp4'), '');
assert.equal(steamVideo('https://user:pass@cdn.steamstatic.com/video.mp4'), '');
assert.equal(
  steamTrailer([
    { hls_h264: 'https://video.akamai.steamstatic.com/trailer.m3u8' },
  ]),
  'https://video.akamai.steamstatic.com/trailer.m3u8',
);
assert.equal(
  steamTrailer([{ mp4: { max: 'https://cdn.steamstatic.com/trailer.mp4' } }]),
  'https://cdn.steamstatic.com/trailer.mp4',
);
assert.equal(steamTrailer([]), '');
const request = (query) =>
  new Request(`https://myfive.test/api/games?${query}`);
assert.equal((await GET(request('q=elden'))).status, 401);
globalThis.testSignedIn = true;
assert.equal((await GET(request('id=-1'))).status, 400);
assert.equal((await GET(request('q=a'))).status, 400);
globalThis.fetch = async (url) => {
  assert.equal(url.origin, 'https://store.steampowered.com');
  assert.equal(url.searchParams.get('term'), 'elden & ring');
  return Response.json({
    items: [
      {
        id: 1245620,
        name: 'ELDEN RING',
        type: 'app',
        tiny_image: 'https://shared.akamai.steamstatic.com/test.jpg',
      },
      { id: 2, name: 'Test', tiny_image: 'https://evil.test/image.jpg' },
      { id: 'invalid', name: 'Invalid' },
    ],
  });
};
const result = await (await GET(request('q=elden%20%26%20ring'))).json();
assert.equal(result.games.length, 2);
assert.equal(result.games[0].name, 'ELDEN RING');
assert.equal(result.games[1].image, '');
globalThis.fetch = async () =>
  Response.json({
    1245620: {
      success: true,
      data: {
        name: 'ELDEN RING',
        type: 'game',
        header_image: 'https://shared.akamai.steamstatic.com/test.jpg',
      },
    },
  });
assert.equal(
  (await (await GET(request('id=1245620'))).json()).games[0].id,
  1245620,
);
globalThis.fetch = async () => {
  throw new Error('unavailable');
};
assert.equal((await GET(request('q=elden'))).status, 502);
console.log(
  'Game search: auth, validation, encoding, lookup, images and failure checks passed.',
);
