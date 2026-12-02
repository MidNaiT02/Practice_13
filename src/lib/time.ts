export const DAY_MINUTES = 1440;

export function timeToMinutes(time: string): number {
  if (!time || !time.includes(':')) return -1;
  const [h, m] = time.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

export function minutesToTime(minutes: number): string {
  const clamped = Math.max(0, Math.min(DAY_MINUTES, minutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTimeRange(start: number, end: number): string {
  return `${minutesToTime(start)} – ${minutesToTime(end)}`;
}

/**
 * Validates a candidate interval against AC1 bounds:
 *   0 ≤ start < end ≤ 1440, and start must be after currentTime.
 * Returns the first failing reason, or null if the interval is valid.
 */
export function validateInterval(
  start: number,
  end: number,
  currentTime: number
): string | null {
  if (start < 0) return 'Start time is required.';
  if (end < 0) return 'End time is required.';
  if (end > DAY_MINUTES) return 'End time cannot exceed 24:00.';
  if (start > end) {
    return 'Bookings cannot span across midnight — the end time is earlier than the start time.';
  }
  if (start === end) return 'End time must be later than the start time.';
  if (start <= currentTime) {
    return `Start time must be after the current time (${minutesToTime(currentTime)}).`;
  }
  return null;
}

export function getCurrentMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '—';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}
