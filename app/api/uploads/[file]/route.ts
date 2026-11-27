import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

export const runtime = 'nodejs';

/** Generated names only — no directories, no traversal. */
const SAFE_NAME = /^[a-z0-9]+-[a-f0-9]{16}\.(jpg|png|webp)$/i;

const CONTENT_TYPE: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export async function GET(_req: NextRequest, { params }: { params: { file: string } }) {
  const name = params.file ?? '';
  if (!SAFE_NAME.test(name)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const extension = name.split('.').pop()?.toLowerCase() ?? '';
  try {
    const bytes = await readFile(path.join(process.cwd(), '.uploads', name));
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        'Content-Type': CONTENT_TYPE[extension] ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
