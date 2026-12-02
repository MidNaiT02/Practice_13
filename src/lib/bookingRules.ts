import { formatTimeRange, validateInterval } from './time';
import type { CheckResult } from '../types';

export const MAX_BOOKING_MINUTES = 120;

export interface BookingRef {
  id: string;
  start: number; // minutes from midnight
  end: number;
  title?: string;
}

/**
 * Core availability check. Single source of truth for AC1–AC5.
 *
 * All times are minutes from midnight (0–1440). Callers that work in
 * "HH:MM" strings should parse them with `timeToMinutes` before calling.
 */
export function evaluateAvailability(
  startMin: number,
  endMin: number,
  bookings: BookingRef[],
  currentTimeMinutes = 0,
  isBlocked = false
): CheckResult {
  // AC1: interval bounds and current-time check
  const intervalError = validateInterval(startMin, endMin, currentTimeMinutes);
  if (intervalError) {
    return { available: false, reasons: [intervalError] };
  }

  // AC3: reject when room is blocked
  if (isBlocked) {
    return { available: false, reasons: ['This room is blocked and unavailable for booking.'] };
  }

  // AC2: reject bookings longer than 120 minutes (exactly 120 is allowed)
  if (endMin - startMin > MAX_BOOKING_MINUTES) {
    return {
      available: false,
      reasons: [`Duration exceeds the maximum limit of ${MAX_BOOKING_MINUTES} minutes. Please shorten your booking.`],
    };
  }

  // AC4: reject intervals overlapping existing bookings (touching endpoints allowed)
  // AC5: never mutate the caller's bookings array — iterate without sort/push/splice.
  for (const b of bookings) {
    if (startMin < b.end && endMin > b.start) {
      const label = b.title ? `"${b.title}"` : `booking ${b.id}`;
      return {
        available: false,
        reasons: [`Overlaps with ${label} (${formatTimeRange(b.start, b.end)}).`],
      };
    }
  }

  return { available: true, reasons: [] };
}
