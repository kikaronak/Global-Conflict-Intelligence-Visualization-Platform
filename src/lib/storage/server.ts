import { getSupabaseAdmin } from '../db/supabase-admin';

const BUCKET = 'event-media';

export async function uploadEventImage(
  file: File,
  eventId: string
): Promise<{ url: string } | { error: string }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { error: 'Supabase admin credentials are not configured on the server.' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `events/${eventId}/${Date.now()}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType: file.type || 'image/jpeg',
    upsert: false,
  });

  if (error) {
    return { error: error.message };
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl };
}
