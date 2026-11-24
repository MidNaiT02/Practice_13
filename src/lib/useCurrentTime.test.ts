// @vitest-environment jsdom
import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCurrentTime } from './useCurrentTime';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test('R1: currentTime auto-refreshes after the interval elapses', () => {
  // Initial time: 10:00 = 600 minutes
  vi.setSystemTime(new Date(2026, 0, 1, 10, 0));
  const { result } = renderHook(() => useCurrentTime());

  expect(result.current[0]).toBe(600);

  // Advance 30 minutes; the interval hasn't fired yet (60s default)
  vi.setSystemTime(new Date(2026, 0, 1, 10, 30));
  act(() => {
    vi.advanceTimersByTime(30_000);
  });
  expect(result.current[0]).toBe(600);

  // Advance past the 60s mark — the hook should pick up the new wall-clock time
  vi.setSystemTime(new Date(2026, 0, 1, 10, 31));
  act(() => {
    vi.advanceTimersByTime(31_000);
  });
  expect(result.current[0]).toBe(631);
});

test('R1: manual set still works alongside auto-refresh', () => {
  vi.setSystemTime(new Date(2026, 0, 1, 10, 0));
  const { result } = renderHook(() => useCurrentTime());

  act(() => {
    result.current[1](750);
  });
  expect(result.current[0]).toBe(750);

  // After the interval fires, it snaps back to the real wall-clock time.
  // advanceTimersByTime also advances the mocked Date, so 10:04 + 60s = 10:05 = 605.
  vi.setSystemTime(new Date(2026, 0, 1, 10, 4));
  act(() => {
    vi.advanceTimersByTime(60_000);
  });
  expect(result.current[0]).toBe(605);
});

test('R1: interval is cleaned up on unmount', () => {
  const clearIntervalSpy = vi.spyOn(global, 'clearInterval');
  vi.setSystemTime(new Date(2026, 0, 1, 10, 0));
  const { unmount } = renderHook(() => useCurrentTime());

  unmount();

  expect(clearIntervalSpy).toHaveBeenCalled();
  clearIntervalSpy.mockRestore();
});
