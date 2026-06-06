import { NextResponse } from 'next/server';
import { Event } from '@/lib/mock-data';
import { getSupabaseAdmin } from '@/lib/db/supabase-admin';

export async function PUT(request: Request) {
  const body = (await request.json()) as { events?: Event[] };
  const events = body.events;

  if (!Array.isArray(events)) {
    return NextResponse.json({ error: 'events array is required' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data: existing, error: fetchError } = await supabase.from('events').select('id');
    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const incomingIds = new Set(events.map((e) => e.id));
    const toDelete = (existing || []).filter((row) => !incomingIds.has(row.id as string));

    for (const row of toDelete) {
      await supabase.from('events').delete().eq('id', row.id);
    }

    for (const evt of events) {
      const { id, ...rest } = evt;
      const { error } = await supabase.from('events').upsert({ id, ...rest }, { onConflict: 'id' });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true, mode: 'supabase' });
  }

  return NextResponse.json({ success: true, mode: 'client', events });
}
