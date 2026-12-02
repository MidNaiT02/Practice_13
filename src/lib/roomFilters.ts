import type { Room } from '../types';

export interface RoomFilters {
  attendees: number;
  equipment: string[];
}

export const DEFAULT_FILTERS: RoomFilters = { attendees: 1, equipment: [] };

export function normalizeAttendees(value: number): number {
  const whole = Math.floor(value);
  return Number.isFinite(whole) && whole >= 1 ? whole : DEFAULT_FILTERS.attendees;
}

export function hasActiveFilters(filters: RoomFilters): boolean {
  return filters.attendees > DEFAULT_FILTERS.attendees || filters.equipment.length > 0;
}

export function getAllEquipment(rooms: Room[]): string[] {
  return [...new Set(rooms.flatMap((r) => r.equipment))].sort();
}

export function filterRooms(rooms: Room[], filters: RoomFilters): Room[] {
  return rooms.filter(
    (room) =>
      room.capacity >= filters.attendees &&
      filters.equipment.every((item) => room.equipment.includes(item))
  );
}

export function resolveSelectedRoom(matches: Room[], selectedId: string): Room | null {
  return matches.find((r) => r.id === selectedId) ?? matches[0] ?? null;
}
