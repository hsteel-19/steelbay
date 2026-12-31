/**
 * The countdown clock. Every song is an hour, and twelve o'clock is when the
 * answers go in. Lit ticks are songs that have a guess.
 */
export default function Dial({ hour, lit, className }: { hour: number; lit: boolean[]; className?: string }) {
  return (
    <svg className={`wr-dial ${className ?? ''}`} viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r="47" className="wr-dial-face" />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="50" y1="8" x2="50" y2={i === 11 ? 20 : 16}
          transform={`rotate(${(i + 1) * 30} 50 50)`}
          className={lit[i] ? 'wr-tick wr-tick-lit' : 'wr-tick'}
        />
      ))}
      <line x1="50" y1="54" x2="50" y2="18" className="wr-hand wr-hand-minute" />
      <line
        x1="50" y1="55" x2="50" y2="29"
        className="wr-hand wr-hand-hour"
        style={{ transform: `rotate(${hour * 30}deg)` }}
      />
      <circle cx="50" cy="50" r="4" className="wr-dial-pin" />
    </svg>
  );
}
