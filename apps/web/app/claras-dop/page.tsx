import type { Metadata, Viewport } from 'next';
import Image from 'next/image';
import { Fredoka, Nunito } from 'next/font/google';
import OsaForm from './OsaForm';
import clara from '@/public/claras-dop/clara.jpg';

const display = Fredoka({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-dop-display' });
const body = Nunito({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--font-dop-body' });

const CHURCH_MAP = 'https://maps.app.goo.gl/PgVfV6zjWJWPpJb7A';
const FIKA_MAP = 'https://www.google.com/maps/search/?api=1&query=Villagatan+17%2C+Stockholm';
const GOOGLE_CAL =
  'https://calendar.google.com/calendar/render?action=TEMPLATE' +
  '&text=' + encodeURIComponent('Claras dop') +
  '&dates=20270123T123000Z/20270123T150000Z' +
  '&location=' + encodeURIComponent('Gustav Adolfskyrkan, Stockholm') +
  '&details=' + encodeURIComponent('Dop kl 13:30. Efter dopet fika på Villagatan 17.\nhttps://www.steelbay.io/claras-dop');

export const metadata: Metadata = {
  metadataBase: new URL('https://www.steelbay.io'),
  title: { absolute: 'Välkommen till Claras dop!' },
  description: 'Lördag 23 januari kl 13:30 i Gustav Adolfskyrkan. Fika efteråt på Villagatan 17.',
  // A family invitation, not something for search engines.
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Välkommen till Claras dop!',
    description: 'Lördag 23 januari kl 13:30 i Gustav Adolfskyrkan.',
    images: [{ url: '/claras-dop/clara.jpg', width: 1050, height: 1400 }],
  },
};

export const viewport: Viewport = { themeColor: '#fff4e8' };

export default function ClarasDop() {
  return (
    <main className={`dop ${display.variable} ${body.variable}`}>
      <Decorations />

      <div className="dop-wrap">
        <p className="dop-kicker">Du är bjuden!</p>

        <div className="dop-photo">
          <div className="dop-photo-frame">
            <Image
              src={clara}
              alt="Clara i mössa, skrattande i parken"
              priority
              placeholder="blur"
              sizes="(max-width: 480px) 86vw, 400px"
            />
          </div>
          <span className="dop-sticker dop-sticker-date" aria-hidden>
            23/1
          </span>
          <span className="dop-sticker dop-sticker-heart" aria-hidden>
            <Heart />
          </span>
        </div>

        <h1 className="dop-title">
          Välkommen till dop för <span className="dop-name">Clara!</span>
        </h1>

        <ul className="dop-cards">
          <li className="dop-card dop-card-pink">
            <span className="dop-icon"><ChurchIcon /></span>
            <div>
              <p className="dop-label">Var</p>
              <p className="dop-value">Gustav Adolfskyrkan</p>
              <a className="dop-link" href={CHURCH_MAP} target="_blank" rel="noopener noreferrer">
                Visa på kartan →
              </a>
            </div>
          </li>
          <li className="dop-card dop-card-blue">
            <span className="dop-icon"><CalendarIcon /></span>
            <div>
              <p className="dop-label">Datum</p>
              <p className="dop-value">Lördag 23 januari</p>
            </div>
          </li>
          <li className="dop-card dop-card-yellow">
            <span className="dop-icon"><ClockIcon /></span>
            <div>
              <p className="dop-label">Tid</p>
              <p className="dop-value">13:30</p>
            </div>
          </li>
          <li className="dop-card dop-card-green">
            <span className="dop-icon"><CupIcon /></span>
            <div>
              <p className="dop-label">Efter dopet</p>
              <p className="dop-value">Fika på Villagatan 17</p>
              <a className="dop-link" href={FIKA_MAP} target="_blank" rel="noopener noreferrer">
                Visa på kartan →
              </a>
            </div>
          </li>
        </ul>

        <section className="dop-osa" aria-labelledby="osa-title">
          <h2 id="osa-title" className="dop-osa-title">OSA</h2>
          <OsaForm />
        </section>

        <section className="dop-cal" aria-labelledby="cal-title">
          <h2 id="cal-title" className="dop-cal-title">
            <CalendarIcon /> Lägg till i kalendern
          </h2>
          <div className="dop-cal-buttons">
            <a className="dop-cal-btn" href="/claras-dop/kalender.ics">
              iPhone
            </a>
            <a className="dop-cal-btn" href={GOOGLE_CAL} target="_blank" rel="noopener noreferrer">
              Google
            </a>
          </div>
        </section>

        <p className="dop-footer">
          Kram från Clara, Cecilia och Henrik <Heart small />
        </p>
      </div>

      <style>{CSS}</style>
    </main>
  );
}

/* ── Little drawings ──────────────────────────────────────────────────────── */

function Heart({ small }: { small?: boolean }) {
  const s = small ? 16 : 26;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden style={{ display: 'inline-block', verticalAlign: '-2px' }}>
      <path
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.9 1.2 5.3 3.1 1.4-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
        fill="#ff7a9a"
      />
    </svg>
  );
}

const iconProps = {
  width: 26,
  height: 26,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

function ChurchIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 2v4M10 4h4M12 6l-6 5v10h12V11z" />
      <path d="M10 21v-4a2 2 0 0 1 4 0v4" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
function CupIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3" />
    </svg>
  );
}

/** Floating stars, dots and clouds behind everything. Purely decorative. */
function Decorations() {
  return (
    <div className="dop-deco" aria-hidden>
      <svg className="deco deco-cloud-1" viewBox="0 0 120 60"><path d="M30 50a20 20 0 0 1 4-39.6A26 26 0 0 1 84 14a18 18 0 0 1 6 36z" fill="#fff" /></svg>
      <svg className="deco deco-cloud-2" viewBox="0 0 120 60"><path d="M30 50a20 20 0 0 1 4-39.6A26 26 0 0 1 84 14a18 18 0 0 1 6 36z" fill="#fff" /></svg>
      <svg className="deco deco-star-1" viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z" fill="#ffd166" /></svg>
      <svg className="deco deco-star-2" viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z" fill="#9fd3ff" /></svg>
      <svg className="deco deco-star-3" viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z" fill="#ffb3c6" /></svg>
      <span className="deco dot dot-1" />
      <span className="deco dot dot-2" />
      <span className="deco dot dot-3" />
      <span className="deco dot dot-4" />
      <span className="deco dot dot-5" />
    </div>
  );
}

/* ── Styles ───────────────────────────────────────────────────────────────── */
// Scoped to .dop so none of it leaks into the Swiss site design. The page
// always renders light: it is an invitation, not part of the site's theming.

const CSS = `
.dop {
  --cream: #fff4e8;
  --ink: #3b2f4a;
  --pink: #ffd6e0;
  --pink-deep: #ec4d77;
  --blue: #d6ecff;
  --yellow: #fff0b8;
  --green: #d8f2dc;
  --lilac: #8a6fd1;
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background:
    radial-gradient(circle at 15% 8%, #ffe1ea 0, transparent 38%),
    radial-gradient(circle at 92% 30%, #dcefff 0, transparent 35%),
    radial-gradient(circle at 10% 75%, #fff1c4 0, transparent 35%),
    var(--cream);
  color: var(--ink);
  font-family: var(--font-dop-body), system-ui, sans-serif;
  color-scheme: light;
}
.dop-wrap {
  position: relative;
  z-index: 1;
  max-width: 460px;
  margin: 0 auto;
  padding: 28px 20px 48px;
  padding-top: max(28px, env(safe-area-inset-top));
  padding-bottom: max(48px, env(safe-area-inset-bottom));
}
.dop-kicker {
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 600;
  text-align: center;
  font-size: 15px;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--lilac);
  margin: 0 0 18px;
}

/* Photo: a white polaroid-ish frame, tilted, with stickers stuck on */
.dop-photo {
  position: relative;
  width: 86%;
  margin: 0 auto;
  animation: dop-pop .7s cubic-bezier(.2,1.4,.4,1) both;
}
.dop-photo-frame {
  background: #fff;
  padding: 10px;
  border-radius: 36px;
  transform: rotate(-2.5deg);
  box-shadow: 0 14px 30px -12px rgba(59,47,74,.35);
}
.dop-photo-frame img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 28px;
}
.dop-sticker {
  position: absolute;
  display: grid;
  place-items: center;
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 700;
}
.dop-sticker-date {
  right: -14px;
  bottom: 34px;
  width: 78px;
  height: 78px;
  border-radius: 50%;
  background: #ffd166;
  color: var(--ink);
  font-size: 22px;
  transform: rotate(12deg);
  box-shadow: 0 6px 14px -6px rgba(59,47,74,.45);
  animation: dop-wobble 3.4s ease-in-out infinite;
}
.dop-sticker-heart {
  left: -12px;
  top: 26px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 6px 14px -6px rgba(59,47,74,.45);
  animation: dop-wobble 3s ease-in-out .6s infinite;
}

.dop-title {
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 600;
  font-size: clamp(30px, 9vw, 42px);
  line-height: 1.1;
  text-align: center;
  margin: 30px 0 26px;
  text-wrap: balance;
}
.dop-name {
  display: inline-block;
  color: var(--pink-deep);
  font-weight: 700;
  font-size: 1.25em;
  transform: rotate(-3deg);
  animation: dop-pop .7s cubic-bezier(.2,1.4,.4,1) .25s both;
}

/* Info cards, slightly tilted like stickers on a fridge */
.dop-cards {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 14px;
}
.dop-card {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 16px 18px;
  border-radius: 22px;
  box-shadow: 0 4px 0 rgba(59,47,74,.08);
}
.dop-card:nth-child(odd)  { transform: rotate(-.8deg); }
.dop-card:nth-child(even) { transform: rotate(.8deg); }
.dop-card-pink   { background: var(--pink); }
.dop-card-blue   { background: var(--blue); }
.dop-card-yellow { background: var(--yellow); }
.dop-card-green  { background: var(--green); }
.dop-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: rgba(255,255,255,.75);
  color: var(--ink);
}
.dop-label {
  margin: 0;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: .06em;
  text-transform: uppercase;
  opacity: .6;
}
.dop-value {
  margin: 2px 0 0;
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 600;
  font-size: 22px;
  line-height: 1.2;
}
.dop-link {
  display: inline-block;
  margin-top: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #fff;
  color: var(--ink);
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
}
.dop-link:active { transform: scale(.96); }

/* OSA */
.dop-osa {
  margin-top: 34px;
  padding: 24px 20px;
  background: #fff;
  border-radius: 28px;
  box-shadow: 0 14px 30px -16px rgba(59,47,74,.35);
  position: relative;
}
.dop-osa-title {
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 700;
  font-size: 34px;
  margin: 0 0 4px;
  color: var(--lilac);
}
.dop-osa label {
  display: block;
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 600;
  font-size: 21px;
  margin-bottom: 2px;
}
.dop-psst {
  margin: 0 0 12px;
  font-size: 16px;
  font-style: italic;
  color: var(--lilac);
}
.dop-osa textarea {
  width: 100%;
  min-height: 96px;
  resize: vertical;
  padding: 14px 16px;
  border: 2.5px solid #eadff5;
  border-radius: 18px;
  background: #fcfaff;
  color: var(--ink);
  font: inherit;
  font-size: 17px; /* 16px+ stops iOS from zooming in on focus */
  line-height: 1.4;
  outline: none;
  transition: border-color .15s;
}
.dop-osa textarea:focus { border-color: var(--lilac); }
.dop-osa textarea::placeholder { color: #a99cb8; }
.dop-btn {
  margin-top: 14px;
  width: 100%;
  min-height: 56px;
  border: 0;
  border-radius: 999px;
  background: var(--pink-deep);
  color: #fff;
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 700;
  font-size: 21px;
  box-shadow: 0 5px 0 #c2375e;
  cursor: pointer;
  transition: transform .1s, box-shadow .1s;
  -webkit-tap-highlight-color: transparent;
}
.dop-btn:active { transform: translateY(4px); box-shadow: 0 1px 0 #c2375e; }
.dop-btn:disabled { opacity: .6; }
.dop-error {
  margin: 10px 0 0;
  color: #c2334f;
  font-weight: 700;
}
.dop-thanks {
  text-align: center;
  padding: 6px 0 2px;
}
.dop-thanks .dop-thanks-big {
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 700;
  font-size: 30px;
  margin: 4px 0 6px;
  color: var(--pink-deep);
  animation: dop-pop .6s cubic-bezier(.2,1.4,.4,1) both;
}
.dop-thanks p { margin: 0 0 6px; font-size: 17px; }
.dop-thanks-names { font-weight: 800; }
.dop-again {
  margin-top: 12px;
  background: none;
  border: 0;
  color: var(--lilac);
  font: inherit;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  padding: 8px;
}

.dop-cal {
  margin-top: 22px;
  padding: 20px;
  background: var(--blue);
  border-radius: 28px;
  transform: rotate(.8deg);
  text-align: center;
}
.dop-cal-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0 0 14px;
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 600;
  font-size: 21px;
}
.dop-cal-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.dop-cal-btn {
  display: grid;
  place-items: center;
  min-height: 50px;
  border-radius: 999px;
  background: #fff;
  color: var(--ink);
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 600;
  font-size: 18px;
  text-decoration: none;
  box-shadow: 0 4px 0 rgba(59,47,74,.12);
  -webkit-tap-highlight-color: transparent;
}
.dop-cal-btn:active { transform: translateY(3px); box-shadow: 0 1px 0 rgba(59,47,74,.12); }
.dop-footer {
  text-align: center;
  text-wrap: balance;
  margin: 34px 0 0;
  font-family: var(--font-dop-display), sans-serif;
  font-weight: 600;
  font-size: 18px;
  opacity: .75;
}

/* Confetti */
.dop-confetti {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;
}
.dop-confetti span {
  position: absolute;
  top: 40%;
  left: 50%;
  width: 10px;
  height: 14px;
  border-radius: 3px;
  opacity: 0;
  animation: dop-confetti 1.4s cubic-bezier(.15,.7,.4,1) forwards;
}

/* Background decorations */
.dop-deco { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.deco { position: absolute; }
.deco-cloud-1 { width: 110px; top: 70px; left: -30px; opacity: .9; animation: dop-drift 9s ease-in-out infinite; }
.deco-cloud-2 { width: 90px; top: 520px; right: -26px; opacity: .9; animation: dop-drift 11s ease-in-out 1s infinite reverse; }
.deco-star-1 { width: 26px; top: 22px; right: 16%; animation: dop-twinkle 2.8s ease-in-out infinite; }
.deco-star-2 { width: 20px; top: 470px; left: 7%; animation: dop-twinkle 3.2s ease-in-out .8s infinite; }
.deco-star-3 { width: 22px; top: 900px; right: 8%; animation: dop-twinkle 3s ease-in-out .3s infinite; }
.dot { width: 10px; height: 10px; border-radius: 50%; }
.dot-1 { background: #ffb3c6; top: 150px; right: 9%; }
.dot-2 { background: #9fd3ff; top: 640px; left: 4%; width: 14px; height: 14px; }
.dot-3 { background: #ffd166; top: 330px; left: 5%; }
.dot-4 { background: #b9e6c0; top: 1040px; left: 10%; width: 12px; height: 12px; }
.dot-5 { background: #d9c8ff; top: 780px; right: 5%; }

@keyframes dop-pop {
  from { opacity: 0; transform: scale(.7) rotate(-6deg); }
}
@keyframes dop-wobble {
  0%, 100% { transform: rotate(12deg) scale(1); }
  50% { transform: rotate(-4deg) scale(1.06); }
}
@keyframes dop-drift {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(16px); }
}
@keyframes dop-twinkle {
  0%, 100% { transform: scale(1) rotate(0); opacity: 1; }
  50% { transform: scale(.7) rotate(20deg); opacity: .6; }
}
@keyframes dop-confetti {
  0% { opacity: 1; transform: translate(0, 0) rotate(0); }
  100% { opacity: 0; transform: translate(var(--x), var(--y)) rotate(var(--r)); }
}

@media (prefers-reduced-motion: reduce) {
  .dop *, .dop *::before, .dop *::after { animation: none !important; }
}
`;
