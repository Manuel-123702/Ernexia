import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth/session';

/** Revoke the signed session cookie for the current browser. */
export async function POST() {
  try {
    clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
