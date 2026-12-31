import type { Metadata, Viewport } from 'next';
import { Figtree, Unbounded } from 'next/font/google';
import Game from './Game';
import './wrapped.css';

const display = Unbounded({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--font-w-display' });
const body = Figtree({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-w-body' });

export const metadata: Metadata = {
  metadataBase: new URL('https://www.steelbay.io'),
  title: { absolute: 'Wrapped topp 1' },
  description: 'Elva låtar, tolv gäster. Vems topp 1 är det?',
  // A party game for the guests, not something for search engines.
  robots: { index: false, follow: false },
  openGraph: { title: 'Wrapped topp 1', description: 'Elva låtar, tolv gäster. Vems topp 1 är det?' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#14123a',
};

export default function WrappedPage() {
  return (
    <main lang="sv" className={`wr ${display.variable} ${body.variable}`}>
      <Game />
    </main>
  );
}
