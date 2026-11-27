'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import { FieldMessage } from '@/components/nova/field-message';

const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const MAX_EDGE = 1400;

/**
 * Downscale and re-encode in the browser before uploading: fast on Cameroonian
 * mobile connections, and metadata (including GPS) never leaves the device.
 */
async function prepareImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Choose a photo (JPG, PNG or WebP).');
  }
  if (file.type === 'image/svg+xml') {
    throw new Error('SVG files are not accepted. Use a JPG, PNG or WebP photo.');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('Photo is too large. Choose one under 15 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('That file could not be read as a photo.'));
    });

    const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not prepare the photo.');
    context.drawImage(image, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error('Could not prepare the photo.'))),
        'image/webp',
        0.85,
      );
    });
    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function ImageUploader({
  value,
  onChange,
  label = 'Photo',
  disabled = false,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  async function upload(file: File) {
    setError('');
    setUploading(true);
    try {
      const blob = await prepareImage(file);
      const form = new FormData();
      form.append('file', blob, 'listing.webp');

      const response = await fetch('/api/uploads', { method: 'POST', body: form });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.url) {
        throw new Error(payload.message ?? 'Upload failed. Please try again.');
      }
      onChange(String(payload.url));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (input.current) input.current.value = '';
    }
  }

  function pick() {
    if (disabled || uploading) return;
    input.current?.click();
  }

  return (
    <div>
      <span className="field-label">{label}</span>

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-[var(--nova-line-strong)] bg-[var(--nova-ink)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-32 w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent p-2">
            <button
              type="button"
              onClick={pick}
              disabled={disabled || uploading}
              className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-black/40 px-2 py-1 text-[0.64rem] font-bold text-white backdrop-blur disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              {uploading ? 'Uploading…' : 'Replace'}
            </button>
            <button
              type="button"
              onClick={() => {
                onChange('');
                setError('');
              }}
              disabled={disabled || uploading}
              className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-black/40 px-2 py-1 text-[0.64rem] font-bold text-white backdrop-blur disabled:opacity-60"
            >
              <Trash2 className="h-3 w-3" />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled && !uploading) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (disabled || uploading) return;
            const file = event.dataTransfer.files?.[0];
            if (file) void upload(file);
          }}
          disabled={disabled || uploading}
          className={`flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-4 py-6 text-center transition-colors ${
            dragging
              ? 'border-[var(--nova-cyan)] bg-[var(--nova-cyan)]/10'
              : 'border-[var(--nova-line-strong)] bg-[var(--nova-ink)]/40 hover:border-[var(--nova-cyan)]/60'
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[var(--nova-cyan)]" />
          ) : (
            <ImagePlus className="h-5 w-5 text-[var(--nova-cyan)]" />
          )}
          <span className="text-[0.74rem] font-bold text-[var(--nova-text)]">
            {uploading ? 'Uploading photo…' : 'Upload a photo'}
          </span>
          <span className="text-[0.64rem] text-[var(--nova-faint)]">
            Tap to choose or drop a file · JPG, PNG or WebP
          </span>
        </button>
      )}

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />

      <FieldMessage>{error}</FieldMessage>
    </div>
  );
}
