import crypto from 'crypto';
import { CURATED_SECURITY_QUESTIONS } from './security-questions-data';

export { CURATED_SECURITY_QUESTIONS };

/**
 * Normalizes an answer before hashing or comparison:
 * Trims leading/trailing whitespace, converts to lower case, collapses internal spaces.
 */
export function normalizeSecurityAnswer(answer: string): string {
  return answer.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Creates a salted SHA-256 hash of the normalized security question answer.
 * Salt is deterministic per user/slot or random salt stored alongside.
 */
export function hashSecurityAnswer(answer: string, salt: string): string {
  const normalized = normalizeSecurityAnswer(answer);
  return crypto.createHmac('sha256', salt).update(normalized).digest('hex');
}

/**
 * Verifies if user-supplied answer matches the stored hash.
 */
export function verifySecurityAnswer(suppliedAnswer: string, storedHash: string, salt: string): boolean {
  const calculated = hashSecurityAnswer(suppliedAnswer, salt);
  try {
    return crypto.timingSafeEqual(Buffer.from(calculated, 'hex'), Buffer.from(storedHash, 'hex'));
  } catch {
    return false;
  }
}
