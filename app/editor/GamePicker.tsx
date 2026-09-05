'use client';
import { useEffect, useState } from 'react';
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
} from '@/components/ui/combobox';

type Game = { id: number; name: string; image: string; year?: string };

export default function GamePicker({
  id,
  label,
  onChange,
  category = 'games',
}: {
  id: number;
  label: string;
  onChange: (id: number) => void;
  category?: 'games' | 'movies';
}) {
  const [selected, setSelected] = useState<Game | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Game[]>([]);
  const [status, setStatus] = useState('Escribe al menos 2 letras.');
  const [lookupError, setLookupError] = useState(false);
  const movie = category === 'movies';
  useEffect(() => {
    if (selected?.id === id) return;
    const controller = new AbortController();
    setSelected(null);
    setLookupError(false);
    if (!id) return;
    fetch(`/api/${category}?id=${id}`, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const body = (await r.json()) as { games: Game[] };
        if (!body.games[0]) throw new Error();
        setSelected(body.games[0]);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLookupError(true);
      });
    return () => controller.abort();
  }, [id, selected?.id, category]);
  useEffect(() => {
    const controller = new AbortController();
    setResults([]);
    if (query.trim().length < 2) {
      setStatus('Escribe al menos 2 letras.');
      return;
    }
    setStatus(movie ? 'Buscando en TMDB…' : 'Buscando en Steam…');
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/${category}?q=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal },
        );
        const body = (await response.json()) as {
          games: Game[];
          error?: string;
        };
        if (!response.ok) throw new Error(body.error);
        if (!controller.signal.aborted) {
          setResults(body.games);
          setStatus(
            body.games.length
              ? ''
              : 'No encontramos resultados. Prueba otro nombre.',
          );
        }
      } catch (error) {
        if (!controller.signal.aborted)
          setStatus(
            error instanceof Error
              ? error.message
              : 'No se pudo buscar. Intenta de nuevo.',
          );
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, category]);
  return (
    <div className={`game-picker ${movie ? 'movie-picker' : ''}`}>
      <span className="game-picker-label">{label}</span>
      <div className="selected-game">
        {selected?.image && (
          <img
            key={selected.image}
            src={selected.image}
            alt=""
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
        <strong>
          {selected?.name ??
            (!id
              ? 'Elige una película'
              : lookupError
                ? 'Juego guardado · nombre no disponible'
                : 'Cargando…')}
        </strong>
      </div>
      <Combobox<Game>
        items={results}
        filter={null}
        value={selected}
        inputValue={query}
        onInputValueChange={setQuery}
        itemToStringLabel={(game) => game.name}
        isItemEqualToValue={(a, b) => a.id === b.id}
        onValueChange={(game) => {
          if (game) {
            setSelected(game);
            onChange(game.id);
            setQuery('');
          }
        }}
      >
        <ComboboxInput
          aria-label={`Buscar ${movie ? 'película' : 'juego'} para ${label}`}
          placeholder={movie ? 'Buscar película…' : 'Buscar juego…'}
          maxLength={80}
          showTrigger={false}
        />
        <ComboboxContent className="game-search-popup">
          {status && <p role="status">{status}</p>}
          <ComboboxList>
            {(game: Game) => (
              <ComboboxItem key={game.id} value={game}>
                {game.image && <img src={game.image} alt="" />}
                <span>
                  {game.name}
                  {game.year ? ` (${game.year})` : ''}
                </span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
