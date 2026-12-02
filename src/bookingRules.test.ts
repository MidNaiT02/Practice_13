import { test, expect } from 'vitest';
import { evaluateAvailability } from './lib/bookingRules.ts';
import { checkAvailability } from './lib/availability.ts';
import { rooms } from './data.ts';

const baseBookings = [
  { id: 'b1', start: 600, end: 660 }, // 10:00–11:00
];

// ---------------------------------------------------------------------------
// AC1 — reject start >= end and requests in the past
// ---------------------------------------------------------------------------

test('AC1: start in the past is rejected', () => {
  const r = evaluateAvailability(539, 600, baseBookings, 540, false);
  expect(r.available).toBe(false);
  expect(r.reasons[0]).toMatch(/after the current time/);
});

test('AC1: start equal to now is rejected', () => {
  const r = evaluateAvailability(540, 600, baseBookings, 540, false);
  expect(r.available).toBe(false);
});

test('AC1: reversed interval (start > end) is rejected', () => {
  const r = evaluateAvailability(750, 720, baseBookings, 540, false);
  expect(r.available).toBe(false);
  expect(r.reasons[0]).toMatch(/end time is earlier/);
});

test('AC1: zero-duration interval (start === end) is rejected', () => {
  const r = evaluateAvailability(720, 720, baseBookings, 540, false);
  expect(r.available).toBe(false);
});

test('AC1: end beyond 24:00 (1440) is rejected', () => {
  const r = evaluateAvailability(1380, 1441, baseBookings, 540, false);
  expect(r.available).toBe(false);
  expect(r.reasons[0]).toMatch(/exceed 24:00/);
});

// ---------------------------------------------------------------------------
// AC2 — enforce maximum duration of 120 minutes (exactly 120 is allowed)
// ---------------------------------------------------------------------------

test('AC2: exactly 120 minutes is allowed', () => {
  const r = evaluateAvailability(720, 840, baseBookings, 540, false);
  expect(r.available).toBe(true);
});

test('AC2: 121 minutes is rejected with the descriptive duration message', () => {
  const r = evaluateAvailability(720, 841, baseBookings, 540, false);
  expect(r.available).toBe(false);
  expect(r.reasons[0]).toMatch(/exceeds the maximum limit of 120 minutes/);
  expect(r.reasons[0]).toMatch(/shorten your booking/i);
});

test('AC2: regression — a 121-minute request is unavailable and names the 120-minute limit', () => {
  const r = evaluateAvailability(540, 661, baseBookings, 530, false);
  expect(r.available).toBe(false);
  expect(r.reasons.length).toBe(1);
  expect(r.reasons[0]).toContain('120 minutes');
  expect(r.reasons[0]).not.toContain('Invalid duration');
});

// ---------------------------------------------------------------------------
// AC3 — reject a blocked room
// ---------------------------------------------------------------------------

test('AC3: blocked room is rejected even with a valid slot', () => {
  const r = evaluateAvailability(660, 720, baseBookings, 540, true);
  expect(r.available).toBe(false);
  expect(r.reasons[0]).toMatch(/blocked/);
});

// ---------------------------------------------------------------------------
// AC4 — reject overlaps; allow bookings that only touch at endpoints
// ---------------------------------------------------------------------------

test('AC4: touching at existing start (end === existing.start) is allowed', () => {
  const r = evaluateAvailability(540, 600, baseBookings, 0, false);
  expect(r.available).toBe(true);
});

test('AC4: touching at existing end (start === existing.end) is allowed', () => {
  const r = evaluateAvailability(660, 720, baseBookings, 540, false);
  expect(r.available).toBe(true);
});

test('AC4: partial overlap is rejected', () => {
  const r = evaluateAvailability(630, 690, baseBookings, 540, false);
  expect(r.available).toBe(false);
  expect(r.reasons[0]).toMatch(/Overlaps/);
});

test('AC4: fully containing an existing booking is rejected', () => {
  const r = evaluateAvailability(570, 690, baseBookings, 540, false);
  expect(r.available).toBe(false);
});

test('AC4: identical interval is rejected', () => {
  const r = evaluateAvailability(600, 660, baseBookings, 540, false);
  expect(r.available).toBe(false);
});

// ---------------------------------------------------------------------------
// AC5 — no mutation of booking data (no push/splice/sort)
// ---------------------------------------------------------------------------

test('AC5: evaluateAvailability does not mutate the bookings array', () => {
  const bookings = [
    { id: 'b1', start: 600, end: 660 },
    { id: 'b2', start: 780, end: 840 },
  ];
  const snapshot = JSON.parse(JSON.stringify(bookings));

  evaluateAvailability(900, 960, bookings, 540, false);

  expect(bookings).toEqual(snapshot);
  expect(bookings.length).toBe(2);
});

test('AC5: checkAvailability does not mutate the string bookings array', () => {
  const bookings = [
    { id: 'b1', start: '10:00', end: '11:00' },
    { id: 'b2', start: '13:00', end: '14:00' },
  ];
  const snapshot = JSON.parse(JSON.stringify(bookings));

  checkAvailability('room-1', '15:00', '16:00', bookings, 540, false);

  expect(bookings).toEqual(snapshot);
  expect(bookings.length).toBe(2);
});

test('AC5: fixture data (src/data.ts) is not mutated after a check', () => {
  const room = rooms.find((r) => r.id === 'thompson-a')!;
  const before = JSON.parse(JSON.stringify(room.bookings));

  // Run a check that would be rejected (overlap) and one that would pass.
  evaluateAvailability(480, 540, room.bookings, 0, false);
  evaluateAvailability(540, 600, room.bookings, 0, false);

  expect(room.bookings).toEqual(before);
});

// ---------------------------------------------------------------------------
// AC6 — clear feedback on desktop and mobile (reason content is present)
// ---------------------------------------------------------------------------

test('AC6: unavailable result always includes a human-readable reason', () => {
  const cases = [
    evaluateAvailability(539, 600, baseBookings, 540, false), // past
    evaluateAvailability(750, 720, baseBookings, 540, false), // reversed
    evaluateAvailability(720, 841, baseBookings, 540, false), // too long
    evaluateAvailability(660, 720, baseBookings, 540, true),  // blocked
    evaluateAvailability(630, 690, baseBookings, 540, false), // overlap
  ];
  for (const r of cases) {
    expect(r.available).toBe(false);
    expect(r.reasons.length).toBeGreaterThan(0);
    expect(r.reasons[0].length).toBeGreaterThan(0);
  }
});

test('AC6: available result has an empty reasons array (no confusing text)', () => {
  const r = evaluateAvailability(660, 720, baseBookings, 540, false);
  expect(r.available).toBe(true);
  expect(r.reasons).toEqual([]);
});
