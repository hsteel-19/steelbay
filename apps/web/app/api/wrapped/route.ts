import { NextResponse } from 'next/server';
import { isCompleteGuess, MAX_NAME_LENGTH } from '@/lib/wrapped';
import { resultsFor, savePlayer } from '@/lib/wrapped-store';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Results and leaderboard, only for a player who has submitted. */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  if (!UUID.test(id)) return fail('Okänd spelare', 400);
  try {
    const results = await resultsFor(id);
    return results ? NextResponse.json(results) : fail('Okänd spelare', 404);
  } catch (err) {
    console.error('wrapped read failed', err);
    return fail('Något gick fel, försök igen', 500);
  }
}

/** Submits all guesses at once and answers with the results. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const id = body?.id;
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const guesses = body?.guesses;

  if (typeof id !== 'string' || !UUID.test(id)) return fail('Okänd spelare', 400);
  if (!name || name.length > MAX_NAME_LENGTH) return fail('Skriv ditt namn', 400);
  if (!isCompleteGuess(guesses)) return fail('Alla namn måste placeras ut', 400);

  try {
    await savePlayer({ id, name, guesses });
    return NextResponse.json(await resultsFor(id));
  } catch (err) {
    console.error('wrapped submit failed', err);
    return fail('Något gick fel, försök igen', 500);
  }
}
