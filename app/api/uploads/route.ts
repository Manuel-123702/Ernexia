import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { requireSeller, isResponse } from '@/lib/auth/guards';

export const runtime = 'nodejs';

/** 6 MB ceiling — the browser already downscales photos before uploading. */
const MAX_BYTES = 6 * 1024 * 1024;

/** 20 uploads per seller per 10 minutes: generous for real edits, hostile to abuse. */
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const uploads = new Map<string, number[]>();

function rateLimited(sellerId: string): boolean {
  if (uploads.size > 5000) uploads.clear();
  const now = Date.now();
  const recent = (uploads.get(sellerId) ?? []).filter((stamp) => now - stamp < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    uploads.set(sellerId, recent);
    return true;
  }
  recent.push(now);
  uploads.set(sellerId, recent);
  return false;
}

interface ImageKind {
  ext: 'jpg' | 'png' | 'webp';
  type: string;
}

/** Trust the bytes, not the declared MIME type or file name. */
function detectImage(buffer: Buffer): ImageKind | null {
  if (buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', type: 'image/jpeg' };
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[8] === 0x49 &&
    buffer[9] === 0x44 &&
    buffer[10] === 0x52
  ) {
    return { ext: 'png', type: 'image/png' };
  }
  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { ext: 'webp', type: 'image/webp' };
  }
  // SVG is deliberately rejected: uploaded markup must never be served.
  return null;
}

/**
 * Seller image upload for product/service listings.
 * Files are stored under `.uploads/` in the app directory and served by
 * `/api/uploads/[file]` with immutable caching. No URL typing required.
 */
export async function POST(req: NextRequest) {
  try {
    const seller = await requireSeller();
    if (isResponse(seller)) return seller;

    if (rateLimited(seller.id)) {
      return NextResponse.json(
        { message: 'Too many uploads in a short time. Please wait a few minutes.' },
        { status: 429 },
      );
    }

    const form = await req.formData().catch(() => null);
    if (!form) {
      return NextResponse.json(
        { message: 'Send the image as multipart form data.' },
        { status: 400 },
      );
    }

    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ message: 'Choose an image to upload.' }, { status: 400 });
    }
    if (file.size === 0) {
      return NextResponse.json({ message: 'That file is empty.' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { message: 'Image is too large. Use a file under 6 MB.' },
        { status: 413 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const kind = detectImage(bytes);
    if (!kind) {
      return NextResponse.json(
        { message: 'Upload a JPG, PNG or WebP image.' },
        { status: 415 },
      );
    }

    const directory = path.join(process.cwd(), '.uploads');
    await mkdir(directory, { recursive: true });

    const name = `${Date.now().toString(36)}-${randomBytes(8).toString('hex')}.${kind.ext}`;
    await writeFile(path.join(directory, name), bytes);

    return NextResponse.json({ ok: true, url: `/api/uploads/${name}` });
  } catch (error) {
    console.error('[ernexia] image upload failed:', {
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { message: 'Could not store that image. Please try again.' },
      { status: 500 },
    );
  }
}
