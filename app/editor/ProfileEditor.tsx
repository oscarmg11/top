'use client';
import { useEffect, useRef, useState } from 'react';
import { Bold, Eye, Heading2, Italic, Quote, Save } from 'lucide-react';
import GamePicker from './GamePicker';

type Profile = {
  slug: string;
  displayName: string;
  bio: string;
  featuredAppId: number;
  trailerUrl: string;
  games: number[];
  reviewTitle: string;
  reviewMarkdown: string;
};
const empty: Profile = {
  slug: '',
  displayName: '',
  bio: '',
  featuredAppId: 1086940,
  trailerUrl: '',
  games: [1086940, 1245620, 1145360, 367520, 413150],
  reviewTitle: '',
  reviewMarkdown: '',
};

export default function ProfileEditor() {
  const [data, setData] = useState(empty),
    [message, setMessage] = useState('');
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    fetch('/api/profile')
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json() as Promise<Profile>;
      })
      .then((profile) => {
        setData(profile);
        setLoaded(true);
      })
      .catch(() =>
        setMessage(
          'No se pudo cargar tu perfil. Recarga la página para intentarlo de nuevo.',
        ),
      );
  }, []);
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    setData((d) => ({ ...d, [key]: value }));
  const format = (before: string, after = before) => {
    const el = textarea.current;
    if (!el) return;
    const start = el.selectionStart,
      end = el.selectionEnd,
      value = data.reviewMarkdown;
    set(
      'reviewMarkdown',
      value.slice(0, start) +
        before +
        value.slice(start, end) +
        after +
        value.slice(end),
    );
  };
  const save = async () => {
    if (!loaded || saving) return;
    setSaving(true);
    setMessage('Guardando…');
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = (await response.json()) as { error?: string };
      setMessage(
        response.ok
          ? 'Guardado. Tu perfil ya está listo.'
          : result.error || 'No se pudo guardar.',
      );
    } catch {
      setMessage(
        'No se pudo guardar. Tus cambios siguen aquí; inténtalo de nuevo.',
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <main className="editor-page">
      <header>
        <a className="brand" href="/">
          <span>MY</span>FIVE<i>.</i>
        </a>
        <div>
          <a href={`/u/${data.slug}`} target="_blank">
            <Eye /> VISTA PREVIA
          </a>
          <button onClick={save} disabled={!loaded || saving}>
            <Save /> GUARDAR
          </button>
        </div>
      </header>
      <div className="editor-layout">
        <aside>
          <p className="kicker">TU PERFIL</p>
          <h1>Edita tu Five.</h1>
          <p>Tu espacio, tus cinco juegos y tus propias palabras.</p>
          <nav>
            <a href="/editor/movies">PELÍCULAS →</a>
            <a href="#perfil">01 · PERFIL</a>
            <a href="#juegos">02 · TOP FIVE</a>
            <a href="#resena">03 · RESEÑA</a>
          </nav>
          <span className="save-message" role="status">
            {message || (!loaded ? 'Cargando perfil…' : '')}
          </span>
        </aside>
        <section>
          <div id="perfil" className="editor-card">
            <h2>Perfil público</h2>
            <div className="form-grid">
              <label>
                NOMBRE
                <input
                  value={data.displayName}
                  onChange={(e) => set('displayName', e.target.value)}
                />
              </label>
              <label>
                URL DEL PERFIL
                <input
                  value={data.slug}
                  onChange={(e) => set('slug', e.target.value)}
                />
              </label>
              <label className="wide">
                BIOGRAFÍA
                <textarea
                  value={data.bio}
                  onChange={(e) => set('bio', e.target.value)}
                />
              </label>
            </div>
          </div>
          <div id="juegos" className="editor-card">
            <h2>Tu Top Five</h2>
            <p>
              El puesto 01 ocupa el banner. Los puestos 02 al 05 aparecen
              debajo.
            </p>
            <div className="five-editor">
              {loaded &&
                data.games.map((id, i) => (
                  <GamePicker
                    key={i}
                    id={id}
                    label={i === 0 ? '01 · BANNER' : `0${i + 1}`}
                    onChange={(gameId) => {
                      const next = [...data.games];
                      next[i] = gameId;
                      set('games', next);
                      if (i === 0 && gameId !== data.games[0]) {
                        set('featuredAppId', gameId);
                        set('trailerUrl', '');
                      }
                    }}
                  />
                ))}
            </div>
            <div className="form-grid">
              <label>
                TRÁILER PERSONALIZADO (OPCIONAL, YOUTUBE)
                <input
                  type="url"
                  placeholder="Vacío = tráiler automático de Steam"
                  value={data.trailerUrl}
                  onChange={(e) => set('trailerUrl', e.target.value)}
                />
              </label>
            </div>
          </div>
          <div id="resena" className="editor-card">
            <h2>Tu reseña</h2>
            <label>
              TÍTULO
              <input
                value={data.reviewTitle}
                onChange={(e) => set('reviewTitle', e.target.value)}
              />
            </label>
            <div className="editor-toolbar">
              <button onClick={() => format('**')} aria-label="Negrita">
                <Bold />
              </button>
              <button onClick={() => format('*')} aria-label="Cursiva">
                <Italic />
              </button>
              <button onClick={() => format('\n## ', '')} aria-label="Título">
                <Heading2 />
              </button>
              <button onClick={() => format('\n> ', '')} aria-label="Cita">
                <Quote />
              </button>
            </div>
            <textarea
              ref={textarea}
              className="blog-editor"
              value={data.reviewMarkdown}
              onChange={(e) => set('reviewMarkdown', e.target.value)}
              placeholder="Empieza a escribir tu reseña…"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
