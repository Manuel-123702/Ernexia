import { NextRequest, NextResponse } from 'next/server';
import { getDirectoryBusinessBySlug } from '@/lib/db/directory';

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const business = await getDirectoryBusinessBySlug(params.slug);
    if (!business) {
      return NextResponse.json({ message: 'Business not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, business });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
