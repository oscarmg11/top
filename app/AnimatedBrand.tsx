'use client';
import { useEffect, useState } from 'react';

const words: Record<string, string> = {
  en: 'Five', es: 'Cinco', de: 'Fünf', sk: 'Päť', fr: 'Cinq',
  it: 'Cinque', nl: 'Vijf', sv: 'Fem', fi: 'Viisi', pl: 'Pięć',
  tr: 'Beş', ro: 'Cinci', ja: '五', ko: '다섯', el: 'Πέντε',
};
export function brandPool() {
  return [...Array(14).fill(words.en), ...Object.values(words)];
}

export default function AnimatedBrand() {
  const [word, setWord] = useState('Five');
  useEffect(() => {
    const pool = brandPool();
    setWord(pool[0]);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setInterval> | undefined;
    const update = () => {
      clearInterval(timer);
      if (!motion.matches) timer = setInterval(() => {
        if (!document.hidden) setWord(pool[Math.floor(Math.random() * pool.length)]);
      }, 3000);
    };
    update();
    motion.addEventListener('change', update);
    return () => { clearInterval(timer); motion.removeEventListener('change', update); };
  }, []);
  return <a className="brand animated-brand" href="/" aria-label="MyFive · Inicio">
    <span aria-hidden="true">MY</span><b key={word} aria-hidden="true">{word}</b><i aria-hidden="true">.</i>
  </a>;
}
