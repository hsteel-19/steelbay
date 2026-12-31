/** Shared by the /wrapped page and its API. Safe for the browser: no facit here. */

export interface Song {
  title: string;
  artist: string;
}

/** In the order the playlist is played. */
export const SONGS: Song[] = [
  { title: 'Summersurf', artist: 'Löwenzahnhonig' },
  { title: 'You Send Me', artist: 'Aretha Franklin' },
  { title: 'Lukas, Dennis och Farsan', artist: 'Valter Nilsson' },
  { title: 'The Life Aquatic', artist: 'Moon Boots' },
  { title: 'On Melancholy Hill', artist: 'Gorillaz' },
  { title: 'Conselho (Ao Vivo)', artist: 'Samba De Raiz' },
  { title: 'Homewrecker', artist: 'sombr' },
  { title: 'These Things Will Come To Be', artist: 'DJ Seinfeld' },
  { title: 'Stockholmsvy', artist: 'Hannes, waterbaby' },
  { title: 'Heartbeats', artist: 'The Knife' },
  { title: 'Everybody Hz', artist: 'Per Hammar' },
];

/** Alphabetical on purpose, so the order gives nothing away. */
export const NAMES = [
  'Alex', 'Axel', 'Catherine', 'Cicci', 'Elvira', 'Fredde',
  'Hempi', 'José', 'Marika', 'Matilda', 'Tim', 'Ylva',
];

export const MAX_PER_SONG = 2;
export const MAX_NAME_LENGTH = 24;

/** One list of names per song. */
export type Guesses = string[][];

export interface Standing {
  name: string;
  score: number;
  rank: number;
  you: boolean;
}

export interface Results {
  score: number;
  guesses: Guesses;
  answers: Guesses;
  standings: Standing[];
}

/** Every name placed exactly once, at most two per song. */
export function isCompleteGuess(value: unknown): value is Guesses {
  if (!Array.isArray(value) || value.length !== SONGS.length) return false;
  if (!value.every(s => Array.isArray(s) && s.length <= MAX_PER_SONG)) return false;
  const placed = value.flat();
  return (
    placed.length === NAMES.length &&
    new Set(placed).size === NAMES.length &&
    placed.every(n => NAMES.includes(n))
  );
}

export function scoreOf(guesses: Guesses, answers: Guesses): number {
  return answers.reduce(
    (sum, names, i) => sum + names.filter(n => guesses[i]?.includes(n)).length,
    0,
  );
}
