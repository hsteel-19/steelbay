'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'claras-dop-osa';
const COLORS = ['#ff7a9a', '#ffd166', '#9fd3ff', '#b9e6c0', '#d9c8ff'];

type State = 'idle' | 'sending' | 'done';

export default function OsaForm() {
  const [names, setNames] = useState('');
  const [state, setState] = useState<State>('idle');
  const [sentNames, setSentNames] = useState('');
  const [error, setError] = useState('');
  const [burst, setBurst] = useState(0);

  // Someone who already replied on this phone sees their thank-you again.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setSentNames(saved);
      setState('done');
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = names.trim();
    if (!trimmed) {
      setError('Skriv in minst ett namn');
      return;
    }
    setError('');
    setState('sending');
    try {
      const res = await fetch('/api/claras-dop/osa', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ names: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Något gick fel, försök igen');
      localStorage.setItem(STORAGE_KEY, trimmed);
      setSentNames(trimmed);
      setNames('');
      setState('done');
      setBurst(b => b + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Något gick fel, försök igen');
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div className="dop-thanks" aria-live="polite">
        {burst > 0 && <Confetti key={burst} />}
        <p className="dop-thanks-big">Hurra, tack!</p>
        <p>
          Vi har skrivit upp <span className="dop-thanks-names">{sentNames}</span>.
        </p>
        <p>Vi ses den 23 januari!</p>
        <button
          type="button"
          className="dop-again"
          onClick={() => {
            localStorage.removeItem(STORAGE_KEY);
            setState('idle');
          }}
        >
          Anmäl fler personer
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="osa-names">Vilka av er kommer?</label>
      <p className="dop-psst">pst... Clara hoppas alla barn kommer</p>
      <textarea
        id="osa-names"
        name="names"
        value={names}
        onChange={e => setNames(e.target.value)}
        placeholder="Skriv namn..."
        maxLength={500}
        autoComplete="name"
        enterKeyHint="send"
      />
      <button type="submit" className="dop-btn" disabled={state === 'sending'}>
        {state === 'sending' ? 'Skickar…' : 'Vi kommer!'}
      </button>
      {error && (
        <p className="dop-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

function Confetti() {
  const pieces = Array.from({ length: 36 }, (_, i) => {
    const angle = (i / 36) * Math.PI * 2;
    const dist = 110 + Math.random() * 120;
    return {
      color: COLORS[i % COLORS.length],
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist - 60,
      r: Math.random() * 720 - 360,
      delay: Math.random() * 0.15,
    };
  });
  return (
    <div className="dop-confetti" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          style={
            {
              background: p.color,
              animationDelay: `${p.delay}s`,
              '--x': `${p.x}px`,
              '--y': `${p.y}px`,
              '--r': `${p.r}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
