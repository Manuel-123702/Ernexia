/**
 * Seller verification workflow.
 *
 * There is no dedicated verification table, so requests and decisions are
 * recorded as `AuditLog` rows against the business. The badge itself is the
 * existing `Business.verifiedBadge` column, which stays the single source of
 * truth for what the public profile displays.
 */
export const VERIFICATION_ACTIONS = [
  'VERIFICATION_REQUESTED',
  'VERIFICATION_APPROVED',
  'VERIFICATION_REJECTED',
] as const;

export type VerificationAction = (typeof VERIFICATION_ACTIONS)[number];

export type VerificationStatus = 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface VerificationMetadata {
  businessName?: string;
  note?: string;
  contactPhone?: string;
  contactEmail?: string;
  decisionNote?: string;
}

export interface VerificationState {
  businessId: string;
  status: VerificationStatus;
  requestedAt: string | null;
  decidedAt: string | null;
  note: string;
  decisionNote: string;
  actorEmail: string | null;
}

export interface VerificationLogRecord {
  action: string;
  targetId: string | null;
  actorEmail?: string | null;
  metadata?: string | null;
  createdAt: Date | string;
}

export function parseVerificationMeta(metadata: string | null | undefined): VerificationMetadata {
  if (!metadata) return {};
  try {
    const parsed = JSON.parse(metadata);
    if (!parsed || typeof parsed !== 'object') return {};
    const result: VerificationMetadata = {};
    for (const key of ['businessName', 'note', 'contactPhone', 'contactEmail', 'decisionNote'] as const) {
      const value = (parsed as Record<string, unknown>)[key];
      if (typeof value === 'string' && value.trim()) result[key] = value.trim().slice(0, 600);
    }
    return result;
  } catch {
    return {};
  }
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function statusFromAction(action: string): VerificationStatus {
  if (action === 'VERIFICATION_REQUESTED') return 'PENDING';
  if (action === 'VERIFICATION_APPROVED') return 'APPROVED';
  if (action === 'VERIFICATION_REJECTED') return 'REJECTED';
  return 'NONE';
}

/**
 * Reduce audit rows (newest first) into one state per business. The newest
 * verification row wins, so a fresh request after a rejection is pending again.
 */
export function verificationStates(
  logs: VerificationLogRecord[],
  businessIds: string[],
): Record<string, VerificationState> {
  const empty = (businessId: string): VerificationState => ({
    businessId,
    status: 'NONE',
    requestedAt: null,
    decidedAt: null,
    note: '',
    decisionNote: '',
    actorEmail: null,
  });

  const states: Record<string, VerificationState> = {};
  for (const id of businessIds) states[id] = empty(id);

  const ordered = logs
    .filter((log) => (VERIFICATION_ACTIONS as readonly string[]).includes(log.action) && log.targetId)
    .slice()
    .sort((a, b) => new Date(toIso(b.createdAt)).getTime() - new Date(toIso(a.createdAt)).getTime());

  const decided = new Set<string>();

  for (const log of ordered) {
    const businessId = log.targetId as string;
    const state = states[businessId];
    if (!state) continue;

    const meta = parseVerificationMeta(log.metadata ?? null);

    if (!decided.has(businessId)) {
      // Newest row decides the current status.
      state.status = statusFromAction(log.action);
      state.actorEmail = log.actorEmail ?? null;
      if (log.action === 'VERIFICATION_REQUESTED') {
        state.requestedAt = toIso(log.createdAt);
        state.note = meta.note ?? '';
        state.decisionNote = '';
      } else {
        state.decidedAt = toIso(log.createdAt);
        state.decisionNote = meta.decisionNote ?? '';
      }
      decided.add(businessId);
      continue;
    }

    // Fill in the other side of the timeline for display.
    if (log.action === 'VERIFICATION_REQUESTED' && !state.requestedAt) {
      state.requestedAt = toIso(log.createdAt);
      if (!state.note) state.note = meta.note ?? '';
    }
    if (log.action !== 'VERIFICATION_REQUESTED' && !state.decidedAt) {
      state.decidedAt = toIso(log.createdAt);
      if (!state.decisionNote) state.decisionNote = meta.decisionNote ?? '';
    }
  }

  return states;
}

export function buildVerificationMetadata(meta: VerificationMetadata): string {
  return JSON.stringify({
    businessName: meta.businessName,
    note: meta.note ?? '',
    contactPhone: meta.contactPhone ?? '',
    contactEmail: meta.contactEmail ?? '',
    decisionNote: meta.decisionNote ?? '',
  });
}
