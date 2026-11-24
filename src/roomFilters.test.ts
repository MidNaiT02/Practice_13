import { test, expect } from 'vitest';
import { checkAvailabilityFromRoom } from './lib/availability';
import { filterRooms, getAllEquipment, hasActiveFilters, normalizeAttendees, resolveSelectedRoom } from './lib/roomFilters';
import { rooms } from './data';

const byId = (id: string) => rooms.find((r) => r.id === id)!;

// F1 — capacity filter
test('F1: attendees equal to capacity keeps the room', () => {
  const ids = filterRooms(rooms, { attendees: 15, equipment: [] }).map((r) => r.id);
  expect(ids).toContain('hum-12');
});

test('F1: attendees above capacity removes the room', () => {
  const ids = filterRooms(rooms, { attendees: 16, equipment: [] }).map((r) => r.id);
  expect(ids).not.toContain('hum-12');
  expect(ids).toEqual(['eng-201', 'sci-340']);
});

// F2 — equipment filter requires ALL selected items
test('F2: every selected equipment item must be present', () => {
  const ids = filterRooms(rooms, {
    attendees: 1,
    equipment: ['Projector', 'Microphone'],
  }).map((r) => r.id);
  expect(ids).toEqual(['sci-340']);
});

test('F2: no equipment selected matches all rooms', () => {
  expect(filterRooms(rooms, { attendees: 1, equipment: [] })).toHaveLength(rooms.length);
});

// F4 — no matches yields an empty list
test('F4: no room matches returns an empty list', () => {
  expect(filterRooms(rooms, { attendees: 31, equipment: [] })).toEqual([]);
  expect(filterRooms(rooms, { attendees: 1, equipment: ['Lab Benches', 'Microphone'] })).toEqual([]);
});

test('filters do not mutate the room catalog', () => {
  const before = JSON.stringify(rooms);
  filterRooms(rooms, { attendees: 10, equipment: ['Projector'] });
  expect(JSON.stringify(rooms)).toBe(before);
});

test('getAllEquipment returns unique sorted items across rooms', () => {
  const items = getAllEquipment(rooms);
  expect(new Set(items).size).toBe(items.length);
  expect(items).toEqual([...items].sort());
  expect(items).toContain('Projector');
});

// F5 — selection follows the filtered list
test('F5: keeps the selected room when it still matches', () => {
  const matches = filterRooms(rooms, { attendees: 10, equipment: [] });
  expect(resolveSelectedRoom(matches, 'sci-340')?.id).toBe('sci-340');
});

test('F5: falls back to the first match when the selected room is filtered out', () => {
  const matches = filterRooms(rooms, { attendees: 10, equipment: [] });
  expect(resolveSelectedRoom(matches, 'thompson-a')?.id).toBe('eng-201');
});

test('normalizeAttendees keeps whole numbers of at least 1 and falls back otherwise', () => {
  expect(normalizeAttendees(12)).toBe(12);
  expect(normalizeAttendees(3.9)).toBe(3);
  expect(normalizeAttendees(0)).toBe(1);
  expect(normalizeAttendees(-5)).toBe(1);
  expect(normalizeAttendees(Number.NaN)).toBe(1);
});

test('hasActiveFilters is false only for default attendees and no equipment', () => {
  expect(hasActiveFilters({ attendees: 1, equipment: [] })).toBe(false);
  expect(hasActiveFilters({ attendees: 2, equipment: [] })).toBe(true);
  expect(hasActiveFilters({ attendees: 1, equipment: ['Projector'] })).toBe(true);
});

test('F4/F5: returns null when nothing matches', () => {
  expect(resolveSelectedRoom([], 'thompson-a')).toBeNull();
});

// F3 — blocked room is never available, even when it matches filters
test('F3: blocked room matching filters is still unavailable', () => {
  const matches = filterRooms(rooms, { attendees: 10, equipment: ['Projector'] });
  expect(matches.map((r) => r.id)).toContain('hum-12');
  const result = checkAvailabilityFromRoom(byId('hum-12'), 600, 660, 540);
  expect(result.available).toBe(false);
});

// Selected room data: availability uses only that room's bookings
test('selected room: same slot is unavailable in one room and available in another', () => {
  // Engineering Lab 201 has Lab Session 201 at 09:00-10:30
  const lab = checkAvailabilityFromRoom(byId('eng-201'), 540, 600, 480);
  expect(lab.available).toBe(false);
  expect(lab.reasons[0]).toContain('Lab Session 201');

  // Thompson A has no booking in that window (its 08:00-09:00 and 10:00-11:00 only touch)
  const thompson = checkAvailabilityFromRoom(byId('thompson-a'), 540, 600, 480);
  expect(thompson.available).toBe(true);
});
