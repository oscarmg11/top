import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

globalThis.testReact = React;
const effects = [];
let states = [],
  index = 0;
globalThis.testHooks = {
  useState(initial) {
    const i = index++;
    if (!(i in states)) states[i] = initial;
    return [
      states[i],
      (value) => {
        states[i] = typeof value === 'function' ? value(states[i]) : value;
      },
    ];
  },
  useEffect(effect) {
    effects.push(effect);
  },
};
const compile = (source) =>
  'data:text/javascript;base64,' +
  Buffer.from(
    ts.transpileModule('const React = globalThis.testReact;\n' + source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        jsx: ts.JsxEmit.React,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  ).toString('base64');
const reviewUrl = compile(
  await readFile(new URL('../app/Review.tsx', import.meta.url), 'utf8'),
);
const youtubeUrl = compile(
  await readFile(new URL('../lib/youtube.ts', import.meta.url), 'utf8'),
);
const { youtubeEmbed } = await import(youtubeUrl);
for (const url of [
  'https://youtu.be/XuCfkgaaa08?si=test',
  'https://www.youtube.com/watch?v=XuCfkgaaa08&list=test',
  'https://youtube.com/shorts/XuCfkgaaa08',
  'https://www.youtube-nocookie.com/embed/XuCfkgaaa08',
])
  assert.match(youtubeEmbed(url), /embed\/XuCfkgaaa08\?/);
for (const url of [
  '',
  'https://youtube.com.evil.test/watch?v=XuCfkgaaa08',
  'javascript:alert(1)',
  'https://youtube.com/watch?v=bad',
])
  assert.equal(youtubeEmbed(url), null);
const trailersUrl = compile(
  await readFile(new URL('../lib/trailers.ts', import.meta.url), 'utf8'),
);
const bannerUrl = compile(
  (
    await readFile(
      new URL('../app/FavoriteBanner.tsx', import.meta.url),
      'utf8',
    )
  )
    .replace(
      "import { steamVideo } from '../lib/trailers';",
      `import { steamVideo } from '${trailersUrl}';`,
    )
    .replace(
      "import { useEffect, useRef, useState } from 'react';",
      'const { useEffect, useState } = globalThis.testHooks; const useRef = React.useRef;',
    )
    .replace(
      "import { youtubeEmbed } from '../lib/youtube';",
      `import { youtubeEmbed } from '${youtubeUrl}';`,
    )
    .replace(
      "import { useEffect, useState } from 'react';",
      'const { useEffect, useState } = globalThis.testHooks;',
    ),
);
const { default: FavoriteBanner } = await import(bannerUrl);
const welcomeUrl = compile((await readFile(new URL('../app/Welcome.tsx', import.meta.url), 'utf8')).replace("import AnimatedBrand from './AnimatedBrand';", 'const AnimatedBrand = () => <a href="/">MyFive</a>;'));
const source = (
  await readFile(new URL('../app/page.tsx', import.meta.url), 'utf8')
)
  .replace("import SiteNav from './SiteNav';", 'const SiteNav = () => null;')
  .replace(
    "import Welcome from './Welcome';",
    `import Welcome from '${welcomeUrl}';`,
  )
  .replace(
    "import FavoriteBanner from './FavoriteBanner';",
    `import FavoriteBanner from '${bannerUrl}';`,
  )
  .replace(
    "import { youtubeEmbed } from '../lib/youtube';",
    `import { youtubeEmbed } from '${youtubeUrl}';`,
  )
  .replace(
    "import { useEffect, useState } from 'react';",
    'const { useEffect, useState } = globalThis.testHooks;',
  )
  .replace(
    "import { Check, Share2 } from 'lucide-react';",
    'const Check = () => null, Share2 = Check;',
  )
  .replace(
    "import Review from './Review';",
    `import Review from '${reviewUrl}';`,
  );
const { default: Home } = await import(compile(source));
const profile = {
  slug: 'test-five',
  displayName: 'Mi nombre',
  bio: 'Mi biografía',
  featuredAppId: 99,
  trailerUrl: '',
  games: [5, 4, 3, 2, 1],
  reviewTitle: 'Mi reseña guardada',
  reviewMarkdown: '**Texto personal**',
};
states = [
  profile,
  {
    99: { id: 99, name: 'Juego actual distinto' },
    5: { id: 5, name: 'Mi primer favorito' },
  },
];
const html = renderToStaticMarkup(React.createElement(Home));
assert.match(html, /Mi primer favorito/);
assert.match(html, /apps\/5\/library_hero/);
assert.ok(!html.includes('apps/5/library_600'));
assert.equal((html.match(/class="game-card"/g) || []).length, 4);
assert.match(html, /<strong>Texto personal<\/strong>/);
assert.ok(!html.includes('ÁLEX') && !html.includes('9.8'));
const listeners = {};
globalThis.window = {
  addEventListener: (event, cb) => (listeners[event] = cb),
  removeEventListener() {},
};
globalThis.document = {
  visibilityState: 'visible',
  addEventListener: (event, cb) => (listeners[event] = cb),
  removeEventListener() {},
};
let saved = profile;
globalThis.fetch = async (url, options) => {
  assert.equal(url, '/api/profile');
  assert.equal(options.cache, 'no-store');
  return Response.json(saved);
};
const cleanup = effects[0]();
await new Promise((resolve) => setTimeout(resolve, 0));
assert.equal(states[0].featuredAppId, 99);
saved = { ...profile, featuredAppId: 100, games: [1, 2, 3, 4, 5] };
listeners.visibilitychange();
await new Promise((resolve) => setTimeout(resolve, 0));
assert.equal(states[0].featuredAppId, 100);
assert.deepEqual(states[0].games, [1, 2, 3, 4, 5]);
globalThis.fetch = async () => new Response('', { status: 500 });
listeners.visibilitychange();
await new Promise((resolve) => setTimeout(resolve, 0));
assert.match(states[2], /No se pudo cargar/);
assert.equal(states[0].featuredAppId, 100);
cleanup();
states = [false, true];
index = 0;
effects.length = 0;
const bannerProps = {
  title: 'First',
  category: 'JUEGOS',
  image: '',
  trailerUrl: 'https://youtu.be/XuCfkgaaa08',
};
renderToStaticMarkup(React.createElement(FavoriteBanner, bannerProps));
let pending;
window.setTimeout = (fn, delay) => {
  assert.equal(delay, 1500);
  pending = fn;
  return 1;
};
window.clearTimeout = () => {
  pending = null;
};
const cancelHover = effects[0]();
assert.equal(states[0], false);
assert.equal(typeof pending, 'function');
cancelHover();
assert.equal(pending, null);
const finishHover = effects[0]();
pending();
assert.equal(states[0], true);
index = 0;
const playingHtml = renderToStaticMarkup(
  React.createElement(FavoriteBanner, bannerProps),
);
assert.match(playingHtml, /hero-video-background/);
assert.match(playingHtml, /mute=1/);
assert.ok(!playingHtml.includes('CERRAR TRÁILER'));
listeners.blur();
assert.equal(states[0], false);
assert.equal(states[1], false);
finishHover();
states = [null, {}, '', false, '', true];
index = 0;
const welcome = renderToStaticMarkup(React.createElement(Home));
assert.match(welcome, /welcome-page/);
assert.match(welcome, /local-session/);
assert.match(welcome, /target="_top"/);
assert.ok(!welcome.includes('game-card'));
console.log(
  'Home: saved selections, hero, review, refresh and failure checks passed.',
);
