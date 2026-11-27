/**
 * Shared in-memory recovery token store.
 * Tokens are short-lived (15 minutes) and single-use.
 * Exported as a singleton so both the verify and reset API routes
 * share the exact same Map instance at runtime.
 */

export interface RecoveryGrant {
  email: string;
  expiresAt: number;
}

export const recoveryGrants = new Map<string, RecoveryGrant>();

