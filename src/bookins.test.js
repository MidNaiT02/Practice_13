import { test, expect } from 'vitest';
import { canBook } from './booking.js';

const defaultInput = () => ({
  start: 660,
  end: 720,
  now: 540,
  blocked: false,
  bookings: [{ start: 600, end: 660 }],
});

function runCase(overrides = {}) {
  const input = { ...defaultInput(), ...overrides };
  const before = JSON.stringify(input.bookings);
  const result = canBook(input);
  expect(JSON.stringify(input.bookings)).toBe(before); // AC5 each time
  return result;
}

test('T01 AC4: touching after is available', () => {
  expect(runCase({ start: 660, end: 720 })).toBe(true);
});

test('T02 AC1: starting now is unavailable', () => {
  expect(runCase({ start: 540, end: 570 })).toBe(false);
});

test('T03 AC1: zero duration is unavailable', () => {
  expect(runCase({ start: 720, end: 720 })).toBe(false);
});

test('T04 AC1: reversed interval is unavailable', () => {
  expect(runCase({ start: 750, end: 720 })).toBe(false);
});

test('T05 AC1: past day end is unavailable', () => {
  expect(runCase({ start: 1380, end: 1441 })).toBe(false);
});

test('T06 AC2: exactly 120 minutes is allowed', () => {
  expect(runCase({ start: 720, end: 840 })).toBe(true);
});

test('T07 AC2: 121 minutes is rejected', () => {
  expect(runCase({ start: 720, end: 841 })).toBe(false);
});

test('T08 AC4: touching before is available', () => {
  expect(runCase({ start: 570, end: 600 })).toBe(true);
});

test('T09 AC4: partial overlap is rejected', () => {
  expect(runCase({ start: 630, end: 690 })).toBe(false);
});

test('T10 AC4: containing the booking is rejected', () => {
  expect(runCase({ start: 570, end: 690 })).toBe(false);
});

test('T11 AC4: inside the booking is rejected', () => {
  expect(runCase({ start: 615, end: 645 })).toBe(false);
});

test('T12 AC4: identical interval is rejected', () => {
  expect(runCase({ start: 600, end: 660 })).toBe(false);
});

test('T13 AC3: blocked room is rejected', () => {
  expect(runCase({ start: 660, end: 720, blocked: true })).toBe(false);
});

test('T14 AC4: no existing bookings allows the request', () => {
  expect(runCase({ start: 630, end: 690, bookings: [] })).toBe(true);
});

test('T15 AC1/AC2: exact day end and 120 minutes is allowed', () => {
  expect(runCase({ start: 1320, end: 1440 })).toBe(true);
});

test('T16 AC1: one minute before now is rejected', () => {
  expect(runCase({ start: 539, end: 600 })).toBe(false);
});

test('T17 AC5: rejected overlap preserves booking data', () => {
  const input = { ...defaultInput(), start: 630, end: 690 };
  const before = JSON.stringify(input.bookings);

  expect(canBook(input)).toBe(false);
  expect(JSON.stringify(input.bookings)).toBe(before);
});