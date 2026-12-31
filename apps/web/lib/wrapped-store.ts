import { statsClient } from '@/lib/mix-stats';
import { isCompleteGuess, scoreOf, type Guesses, type Results } from '@/lib/wrapped';

/** Server-side only: reads the facit and the players. */

interface Player {
  id: string;
  name: string;
  guesses: Guesses;
}

/**
 * `npm run dev` keeps players in memory, so local test rounds never end up on
 * the real leaderboard. WRAPPED_STORE=supabase uses the real table locally.
 */
const useMemory =
  process.env.NODE_ENV !== 'production' && process.env.WRAPPED_STORE !== 'supabase';
const globalStore = globalThis as unknown as { wrappedPlayers?: Map<string, Player> };
const memory = (globalStore.wrappedPlayers ??= new Map());

/** The facit is an env var because the repo is public. */
function readAnswers(): Guesses {
  const answers: unknown = JSON.parse(process.env.WRAPPED_ANSWERS ?? 'null');
  if (!isCompleteGuess(answers)) throw new Error('WRAPPED_ANSWERS is missing or malformed');
  return answers;
}

/** First submission wins. Sending the same id again changes nothing. */
export async function savePlayer(player: Player): Promise<void> {
  if (useMemory) {
    if (!memory.has(player.id)) memory.set(player.id, player);
    return;
  }
  const { error } = await statsClient.from('wrapped_players').insert(player);
  if (error && error.code !== '23505') throw error;
}

async function listPlayers(): Promise<Player[]> {
  if (useMemory) return Array.from(memory.values());
  const { data, error } = await statsClient
    .from('wrapped_players')
    .select('id, name, guesses')
    .order('created_at');
  if (error) throw error;
  return data as Player[];
}

/** Null unless this id has submitted, so nobody can read the facit early. */
export async function resultsFor(id: string): Promise<Results | null> {
  const answers = readAnswers();
  const players = await listPlayers();
  const me = players.find(p => p.id === id);
  if (!me) return null;

  const scored = players
    .map(p => ({ name: p.name, score: scoreOf(p.guesses, answers), you: p.id === id }))
    .sort((a, b) => b.score - a.score);

  return {
    score: scoreOf(me.guesses, answers),
    guesses: me.guesses,
    answers,
    // Equal scores share a rank.
    standings: scored.map(p => ({ ...p, rank: scored.findIndex(o => o.score === p.score) + 1 })),
  };
}
