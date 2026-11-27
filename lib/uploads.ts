/**
 * Listing images are either an uploaded file served by this app or a legacy
 * absolute URL. Anything else (javascript:, data:, relative paths) is dropped.
 */
export function sanitizeImageUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/api/uploads/')) return trimmed.slice(0, 200);
  try {
    const url = new URL(trimmed);
    if (url.protocol === 'http:' || url.protocol === 'https:') return trimmed.slice(0, 500);
  } catch {
    /* not an absolute URL */
  }
  return null;
}
