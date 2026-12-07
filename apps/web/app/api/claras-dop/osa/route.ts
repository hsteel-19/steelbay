import { NextResponse } from 'next/server';
import { isMissingSchema, statsClient } from '@/lib/mix-stats';

export const dynamic = 'force-dynamic';

/**
 * OSA for /claras-dop. Writes one row to dop_osa with the service key.
 * The browser never gets a Supabase credential (see CLAUDE.md).
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 });
  }

  const raw = (body as { names?: unknown })?.names;
  const names = typeof raw === 'string' ? raw.trim() : '';

  if (names.length === 0) {
    return NextResponse.json({ error: 'Skriv minst ett namn' }, { status: 400 });
  }
  if (names.length > 500) {
    return NextResponse.json({ error: 'Lite för långt, korta gärna ner' }, { status: 400 });
  }

  const { error } = await statsClient.from('dop_osa').insert({ names });

  if (error) {
    if (isMissingSchema(error.code)) {
      console.error('dop_osa missing: run supabase/migrations/003_dop_osa.sql');
    } else {
      console.error('dop_osa insert failed', error);
    }
    return NextResponse.json({ error: 'Något gick fel, försök igen' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
