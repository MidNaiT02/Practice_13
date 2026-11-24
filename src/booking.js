import { evaluateAvailability } from './lib/bookingRules.ts';

/**
 * Determines whether a booking request can be accepted.
 *
 * Boolean adapter over `evaluateAvailability` (the single source of truth for
 * AC1–AC5). Kept as a thin wrapper so existing callers and tests that expect a
 * boolean return value keep working unchanged.
 *
 * Input shape (flat):
 *   start, end : minutes from midnight (0–1440)
 *   now        : current time in minutes from midnight
 *   blocked    : boolean flag for the room
 *   bookings   : array of { start, end } existing bookings
 */
export function canBook(input) {
  const { start, end, now = 0, blocked = false, bookings = [] } = input;
  const result = evaluateAvailability(
    start,
    end,
    bookings.map((b) => ({ id: b.id ?? '', start: b.start, end: b.end })),
    now,
    blocked
  );
  return result.available;
}
