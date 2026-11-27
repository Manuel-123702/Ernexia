/**
 * Focus and reveal the first invalid control after a failed submit. Ids are
 * passed in the order the fields appear on screen, so the browser never jumps
 * to a field the user has already scrolled past.
 */
export function focusFirstInvalid(ids: string[]): boolean {
  if (typeof document === 'undefined') return false;
  for (const id of ids) {
    const element = document.getElementById(id);
    if (!element) continue;
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    try {
      (element as HTMLElement).focus({ preventScroll: true });
    } catch {
      (element as HTMLElement).focus();
    }
    return true;
  }
  return false;
}

/** Count distinct field errors for the compact "2 fields need attention" note. */
export function countFieldErrors(errors: Record<string, string>): number {
  return Object.keys(errors).filter((key) => key !== 'form').length;
}
