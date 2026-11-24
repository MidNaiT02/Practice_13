import { test, expect } from 'vitest';
import { checkAvailability } from './lib/availability.ts';

// AC4 — endpoint touch must be allowed
test('T8: booking ending exactly at existing booking start is allowed', () => {
  const bookings = [
    { id: 'b1', start: '10:00', end: '11:00' }
  ];
  const result = checkAvailability('room-1', '09:00', '10:00', bookings, 0, false);
  expect(result.available).toBe(true);   // buggy code returns false
});

test('T9: booking starting exactly at existing booking end is allowed', () => {
  const bookings = [
    { id: 'b1', start: '10:00', end: '11:00' }
  ];
  const result = checkAvailability('room-1', '11:00', '12:00', bookings, 0, false);
  expect(result.available).toBe(true);   // buggy code returns false
});

// AC5 — booking data must not change
test('T10: checkAvailability does not mutate the bookings array', () => {
  const bookings = [
    { id: 'b1', start: '10:00', end: '11:00' },
    { id: 'b2', start: '13:00', end: '14:00' }
  ];
  const snapshot = JSON.parse(JSON.stringify(bookings)); // deep copy

  checkAvailability('room-1', '15:00', '16:00', bookings, 0, false);

  expect(bookings).toEqual(snapshot);  // buggy code fails here
  expect(bookings.length).toBe(2);     // fails if code pushed a temp entry
});
