'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MAX_NAME_LENGTH, MAX_PER_SONG, NAMES, SONGS, type Guesses, type Results,
} from '@/lib/wrapped';
import Dial from './Dial';
import Fireworks from './Fireworks';

const STORAGE_KEY = 'wrapped-2026';
const REVIEW = SONGS.length; // the step after the last song

interface Saved {
  id: string;
  name: string;
  guesses: Guesses;
  step: number;
  phase: 'intro' | 'play' | 'done';
  /** Set once the overview has been reached: songs then lead back to it. */
  reviewed?: boolean;
}

/** crypto.randomUUID needs https, and testing on a phone over wifi is http. */
function newId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

function load(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (saved?.id && saved.guesses?.length === SONGS.length) return saved;
  } catch {
    // Private mode or broken data: start over.
  }
  return { id: newId(), name: '', guesses: SONGS.map(() => []), step: 0, phase: 'intro' };
}

export default function Game() {
  const [state, setState] = useState<Saved | null>(null);

  useEffect(() => { setState(load()); }, []);
  useEffect(() => {
    if (!state) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The game still works, it just does not survive a reload.
    }
  }, [state]);

  const step = state?.step;
  const phase = state?.phase;
  // Braces matter: newer Chrome returns a promise from scrollTo, and React would
  // treat that as a cleanup function and crash.
  useEffect(() => { window.scrollTo(0, 0); }, [step, phase]);

  if (!state) return null;
  const update = (patch: Partial<Saved>) => setState(s => (s ? { ...s, ...patch } : s));

  if (state.phase === 'intro') {
    return <Intro name={state.name} onStart={name => update({ name, phase: 'play' })} />;
  }
  if (state.phase === 'done') {
    return <Result id={state.id} />;
  }
  if (state.step === REVIEW) {
    return (
      <Review
        state={state}
        onEdit={i => update({ step: i, reviewed: true })}
        onDone={() => update({ phase: 'done' })}
      />
    );
  }
  return (
    <SongStep
      key={state.step}
      step={state.step}
      guesses={state.guesses}
      reviewed={!!state.reviewed}
      onGuess={guesses => update({ guesses })}
      onStep={next => update({ step: next })}
    />
  );
}

function Intro({ name: initial, onStart }: { name: string; onStart: (name: string) => void }) {
  const [name, setName] = useState(initial);
  const [error, setError] = useState(false);

  return (
    <form
      className="wr-screen wr-intro"
      onSubmit={e => {
        e.preventDefault();
        const trimmed = name.trim();
        if (trimmed) onStart(trimmed);
        else setError(true);
      }}
    >
      <Dial hour={11} lit={Array(12).fill(true)} className="wr-dial-big" />
      <h1 className="wr-h1">Wrapped<br />topp 1</h1>
      <p className="wr-lead">
        Elva låtar, tolv gäster. Lyssna och gissa vems mest spelade låt 2026 det är.
      </p>
      <ul className="wr-rules">
        <li>Varje namn går bara att använda en gång.</li>
        <li>En av låtarna är topp 1 hos två personer. Du får välja upp till två namn per låt.</li>
        <li>Du kan ändra dig ända tills du skickar in.</li>
      </ul>
      <label className="wr-label" htmlFor="wr-name">Vad heter du?</label>
      <input
        id="wr-name"
        className="wr-input"
        value={name}
        onChange={e => { setName(e.target.value); setError(false); }}
        maxLength={MAX_NAME_LENGTH}
        autoComplete="given-name"
        enterKeyHint="go"
        placeholder="Ditt namn"
        aria-invalid={error}
      />
      {error && <p className="wr-error" role="alert">Skriv ditt namn först</p>}
      <button className="wr-btn" type="submit">Börja gissa</button>
    </form>
  );
}

function SongStep({ step, guesses, reviewed, onGuess, onStep }: {
  step: number;
  guesses: Guesses;
  reviewed: boolean;
  onGuess: (g: Guesses) => void;
  onStep: (n: number) => void;
}) {
  const [note, setNote] = useState('');
  const song = SONGS[step];
  const picked = guesses[step];

  function tap(name: string) {
    if (picked.includes(name)) {
      setNote('');
      onGuess(guesses.map((g, i) => (i === step ? g.filter(n => n !== name) : g)));
      return;
    }
    if (picked.length >= MAX_PER_SONG) {
      setNote('Max två namn per låt. Tryck på ett valt namn för att ta bort det.');
      return;
    }
    const from = guesses.findIndex(g => g.includes(name));
    setNote(from >= 0 ? `${name} flyttades hit från låt ${from + 1}` : '');
    onGuess(guesses.map((g, i) => {
      const rest = g.filter(n => n !== name);
      return i === step ? [...rest, name] : rest;
    }));
  }

  return (
    <section className="wr-screen wr-song" aria-labelledby="wr-song-title">
      <header className="wr-song-head">
        <Dial hour={step + 1} lit={guesses.map(g => g.length > 0)} />
        <div className="wr-song-meta">
          <p className="wr-count">Låt {step + 1} av {SONGS.length}</p>
          <h1 id="wr-song-title" className="wr-h2">{song.title}</h1>
          <p className="wr-artist">{song.artist}</p>
        </div>
      </header>

      <p className="wr-question">Vems topp 1 är det här?</p>
      <div className="wr-names">
        {NAMES.map(name => {
          const at = guesses.findIndex(g => g.includes(name));
          const here = at === step;
          return (
            <button
              key={name}
              type="button"
              className={`wr-name ${here ? 'is-here' : at >= 0 ? 'is-used' : ''}`}
              aria-pressed={here}
              onClick={() => tap(name)}
            >
              {name}
              {at >= 0 && !here && <small>låt {at + 1}</small>}
            </button>
          );
        })}
      </div>
      <p className="wr-note" aria-live="polite">{note}</p>

      <nav className="wr-nav">
        {step > 0 && !reviewed && (
          <button type="button" className="wr-btn wr-btn-quiet" onClick={() => onStep(step - 1)}>
            Tillbaka
          </button>
        )}
        <button type="button" className="wr-btn" onClick={() => onStep(reviewed ? REVIEW : step + 1)}>
          {reviewed || step + 1 === SONGS.length ? 'Se mina svar' : picked.length ? 'Nästa låt' : 'Hoppa över'}
        </button>
      </nav>
    </section>
  );
}

function Review({ state, onEdit, onDone }: {
  state: Saved;
  onEdit: (step: number) => void;
  onDone: () => void;
}) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const left = NAMES.filter(n => !state.guesses.some(g => g.includes(n)));

  async function send() {
    setSending(true);
    setError('');
    try {
      const res = await fetch('/api/wrapped', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: state.id, name: state.name, guesses: state.guesses }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error);
      onDone();
    } catch (err) {
      const known = err instanceof Error && err.name === 'Error' && err.message;
      setError(known || 'Ingen kontakt med servern. Dina svar är sparade, försök igen.');
      setSending(false);
    }
  }

  return (
    <section className="wr-screen">
      <header className="wr-song-head">
        <Dial hour={12} lit={[...state.guesses.map(g => g.length > 0), left.length === 0]} />
        <div className="wr-song-meta">
          <p className="wr-count">Snart tolvslaget</p>
          <h1 className="wr-h2">Dina svar, {state.name}</h1>
        </div>
      </header>

      {left.length > 0 && (
        <div className="wr-left" role="status">
          <p>{left.length === 1 ? 'Ett namn är kvar' : `${left.length} namn är kvar`}: <strong>{left.join(', ')}</strong></p>
          <p>Tryck på en låt för att placera ut {left.length === 1 ? 'det' : 'dem'}.</p>
        </div>
      )}

      <ol className="wr-list">
        {SONGS.map((song, i) => (
          <li key={song.title}>
            <button type="button" className="wr-row" onClick={() => onEdit(i)}>
              <span className="wr-num">{i + 1}</span>
              <span className="wr-row-song">{song.title}<small>{song.artist}</small></span>
              <span className={state.guesses[i].length ? 'wr-row-names' : 'wr-row-names is-empty'}>
                {state.guesses[i].join(' + ') || 'Välj'}
              </span>
            </button>
          </li>
        ))}
      </ol>

      {error && <p className="wr-error" role="alert">{error}</p>}
      <nav className="wr-nav">
        <button type="button" className="wr-btn" disabled={left.length > 0 || sending} onClick={send}>
          {sending ? 'Skickar…' : left.length > 0 ? 'Placera alla namn först' : 'Skicka in mina svar'}
        </button>
      </nav>
    </section>
  );
}

function verdict(score: number): string {
  if (score === NAMES.length) return 'Full pott. Misstänkt bra.';
  if (score >= 8) return 'Du känner ditt gäng.';
  if (score >= 4) return 'Helt okej lyssnat.';
  return 'Nytt år, nya chanser.';
}

function Result({ id }: { id: string }) {
  const [data, setData] = useState<Results | null>(null);
  const [error, setError] = useState('');
  const [showAnswers, setShowAnswers] = useState(false);
  const loaded = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/wrapped?id=${id}`, { cache: 'no-store' });
      if (!res.ok) throw new Error();
      setData(await res.json());
      loaded.current = true;
      setError('');
    } catch {
      if (!loaded.current) setError('Kunde inte hämta resultatet, försöker igen…');
    }
  }, [id]);

  // The leaderboard fills up as the other guests submit.
  useEffect(() => {
    refresh();
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, 5000);
    return () => clearInterval(timer);
  }, [refresh]);

  if (!data) return <p className="wr-screen wr-loading" role="status">{error || 'Räknar poäng…'}</p>;

  return (
    <section className="wr-screen">
      <Fireworks />
      <header className="wr-score">
        <p className="wr-count">Tolvslaget</p>
        <h1><span className="wr-score-num">{data.score}</span> av {NAMES.length} rätt</h1>
        <p className="wr-lead">{verdict(data.score)}</p>
      </header>

      <h2 className="wr-h3">Topplistan</h2>
      <ol className="wr-board">
        {data.standings.map((p, i) => (
          <li key={i} className={`${p.rank === 1 ? 'is-first' : ''} ${p.you ? 'is-you' : ''}`}>
            <span className="wr-num">{p.rank}</span>
            <span className="wr-board-name">{p.name}{p.you && <small>du</small>}</span>
            <span className="wr-board-score">{p.score}</span>
          </li>
        ))}
      </ol>
      <p className="wr-hint">Listan uppdateras när fler skickar in.</p>

      {showAnswers ? (
        <>
          <h2 className="wr-h3">Facit</h2>
          <ol className="wr-list">
            {SONGS.map((song, i) => (
              <li key={song.title} className="wr-row wr-facit">
                <span className="wr-num">{i + 1}</span>
                <span className="wr-row-song">
                  {song.title}
                  <small>Du gissade {data.guesses[i].join(' + ') || 'inget'}</small>
                </span>
                <span className="wr-facit-names">
                  {data.answers[i].map(n => {
                    const hit = data.guesses[i].includes(n);
                    return (
                      <span key={n} className={hit ? 'is-hit' : 'is-miss'}>
                        {n} <span aria-label={hit ? 'rätt' : 'fel'}>{hit ? '✓' : '✗'}</span>
                      </span>
                    );
                  })}
                </span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <div className="wr-reveal">
          <p>Vänta gärna tills alla har skickat in, så att ingen får facit i förväg.</p>
          <button type="button" className="wr-btn" onClick={() => setShowAnswers(true)}>Visa facit</button>
        </div>
      )}
    </section>
  );
}
