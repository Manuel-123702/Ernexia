import { cookies } from 'next/headers';
import { LOCALE_COOKIE, parseLocale, type Locale } from '@/lib/i18n';

/** Server-only: read the language cookie for `<html lang>` and server copy. */
export function getServerLocale(): Locale {
  try {
    return parseLocale(cookies().get(LOCALE_COOKIE)?.value);
  } catch {
    return 'en';
  }
}
