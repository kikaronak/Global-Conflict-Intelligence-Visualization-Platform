import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import {
  createAdminSessionToken,
  getSessionCookieOptions,
  isAdminPasswordConfigured,
} from '@/lib/auth/session';

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      { error: 'ADMIN_PASSWORD is not configured on the server.' },
      { status: 503 }
    );
  }

  const body = (await request.json()) as { password?: string };
  const password = body.password ?? '';
  const expected = process.env.ADMIN_PASSWORD!;

  if (!safeEqual(password, expected)) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const token = await createAdminSessionToken();
  const response = NextResponse.json({ success: true });
  const opts = getSessionCookieOptions();
  response.cookies.set(opts.name, token, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: opts.path,
    maxAge: opts.maxAge,
  });
  return response;
}
