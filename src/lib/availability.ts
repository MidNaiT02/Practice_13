import type { CheckResult, Room } from '../types';
import { timeToMinutes } from './time';
import { evaluateAvailability } from './bookingRules';

/**
 * Checks whether a room can be booked for a given interval.
 *
 * String-time adapter over `evaluateAvailability` (the single source of truth
 * for AC1–AC5). Parses "HH:MM" inputs to minutes once at the boundary.
 */
export function checkAvailability(
  roomId: string,
  startTime: string,
  endTime: string,
  bookings: { id: string; start: string; end: string }[],
  currentTimeMinutes = 0,
  isBlocked = false
): CheckResult {
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);

  // Parse string bookings to the minute-based shape the core function expects.
  // Build a fresh array so the caller's array is never touched (AC5).
  const minuteBookings = bookings.map((b) => ({
    id: b.id,
    start: timeToMinutes(b.start),
    end: timeToMinutes(b.end),
  }));

  return evaluateAvailability(startMin, endMin, minuteBookings, currentTimeMinutes, isBlocked);
}

/**
 * Numeric-minute adapter used by the UI, which keeps room bookings in minutes.
 */
export function checkAvailabilityFromRoom(
  room: Room,
  start: number,
  end: number,
  currentTime: number
): CheckResult {
  return evaluateAvailability(start, end, room.bookings, currentTime, room.blocked);
}
