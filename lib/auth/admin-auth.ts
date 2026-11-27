/**
 * Server-Side Administrator Identity and Access Control
 * Authoritative security boundary for ERNEXIA Admin Dashboard.
 */

export const CONFIGURED_ADMIN_EMAIL = (
  process.env.ERNEXIA_ADMIN_EMAIL || 'tessohmanuel@gmail.com'
).trim().toLowerCase();

export const ADMIN_CONTACT = {
  email: CONFIGURED_ADMIN_EMAIL,
  phone1: '+237650921917',
  phone2: '+2375207523',
};

/**
 * Normalizes email address for consistent comparison.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Checks if the given email matches the authorized administrator email.
 */
export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return normalizeEmail(email) === CONFIGURED_ADMIN_EMAIL;
}

/**
 * Server-side guard to verify ADMIN authorization.
 * Throws or returns boolean according to caller need.
 */
export function assertAdminAuthorization(userEmail?: string | null, userRole?: string | null): boolean {
  if (!userEmail) {
    throw new Error('Unauthorized: Authentication required for administrator operations.');
  }

  const normalized = normalizeEmail(userEmail);
  if (normalized !== CONFIGURED_ADMIN_EMAIL) {
    throw new Error('Forbidden: Access denied. Only the platform administrator can access this module.');
  }

  return true;
}

