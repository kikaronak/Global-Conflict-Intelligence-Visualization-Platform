import { NextResponse } from 'next/server';
import { uploadEventImage } from '@/lib/storage/server';

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get('file');
  const eventId = formData.get('eventId');

  if (!(file instanceof File) || typeof eventId !== 'string' || !eventId) {
    return NextResponse.json({ error: 'file and eventId are required' }, { status: 400 });
  }

  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'Only image uploads are allowed' }, { status: 400 });
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'Image must be under 5MB' }, { status: 400 });
  }

  const result = await uploadEventImage(file, eventId);
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ url: result.url });
}
