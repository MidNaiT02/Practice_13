export type ReasonCode =
  | 'available'
  | 'blocked'
  | 'past'
  | 'too_long'
  | 'overlap'
  | 'invalid';

export interface ExplainRequest {
  roomLabel: string;
  start: number;
  end: number;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}

export interface ExplainResponse {
  explanation: string;
}

/**
 * Maps a checker result to the reason code the adapter understands, by
 * matching the checker's own reason wording. Shared by the UI and tests so
 * the mapping cannot drift between call sites.
 */
export function resolveReasonCode(result: { available: boolean; reasons: string[] }): ReasonCode {
  if (result.available) return 'available';
  const joined = result.reasons.join(' ').toLowerCase();
  if (joined.includes('blocked')) return 'blocked';
  if (joined.includes('past') || joined.includes('current time')) return 'past';
  if (joined.includes('duration') || joined.includes('exceed')) return 'too_long';
  if (joined.includes('overlap')) return 'overlap';
  return 'invalid';
}

export class LlmAdapterError extends Error {}

const MAX_LABEL_LENGTH = 80;
const MAX_EXPLANATION_LENGTH = 400;
const SIMULATED_LATENCY_MS = 500;

const REASON_CODES: ReasonCode[] = [
  'available',
  'blocked',
  'past',
  'too_long',
  'overlap',
  'invalid',
];

function isValidRequest(req: ExplainRequest): boolean {
  if (typeof req.roomLabel !== 'string' || req.roomLabel.trim().length === 0) return false;
  if (req.roomLabel.length > MAX_LABEL_LENGTH) return false;
  if (!Number.isInteger(req.start) || !Number.isInteger(req.end)) return false;
  if (req.start < 0 || req.end > 1440 || req.start >= req.end) return false;
  if (typeof req.isAvailable !== 'boolean') return false;
  return REASON_CODES.includes(req.reasonCode);
}

function buildExplanation(req: ExplainRequest): string {
  const window = `${formatMinutes(req.start)}–${formatMinutes(req.end)}`;
  let text: string;

  switch (req.reasonCode) {
    case 'blocked':
      text = `${req.roomLabel} is marked as blocked, so ${window} cannot be booked regardless of other bookings.`;
      break;
    case 'past':
      text = `The requested slot ${window} is in the past relative to the current time, so ${req.roomLabel} is not available.`;
      break;
    case 'too_long':
      text = `The requested slot ${window} exceeds the maximum booking duration of 120 minutes for ${req.roomLabel}.`;
      break;
    case 'overlap':
      text = `The requested slot ${window} overlaps an existing booking in ${req.roomLabel}, so the room is unavailable.`;
      break;
    case 'invalid':
      text = `The requested time range for ${req.roomLabel} is not a valid slot, so availability cannot be confirmed.`;
      break;
    case 'available':
      text = `${req.roomLabel} is free during ${window}: it is not blocked, the slot is in the future, the duration is within limits, and no existing booking overlaps.`;
      break;
  }

  return text.length > MAX_EXPLANATION_LENGTH
    ? text.slice(0, MAX_EXPLANATION_LENGTH - 1) + '…'
    : text;
}

function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Mock LLM adapter. Explains an ALREADY-COMPUTED availability result.
 * It never decides availability and never touches booking data.
 * Throws LlmAdapterError on invalid input; the caller is responsible
 * for showing a deterministic fallback.
 */
export async function explainAvailability(req: ExplainRequest): Promise<ExplainResponse> {
  if (!isValidRequest(req)) {
    throw new LlmAdapterError('Invalid explanation request.');
  }

  await delay(SIMULATED_LATENCY_MS);

  return { explanation: buildExplanation(req) };
}

/** Deterministic fallback used when the adapter fails; no latency, no throw. */
export function fallbackExplanation(req: ExplainRequest): string {
  if (req.isAvailable) {
    return `Availability status: Available. The deterministic checker confirmed this slot. (Explanation service is unavailable.)`;
  }
  return `Availability status: Unavailable. The deterministic checker rejected this slot. (Explanation service is unavailable.)`;
}
