import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  explainAvailability,
  fallbackExplanation,
  resolveReasonCode,
  LlmAdapterError,
  type ExplainRequest,
} from './mockLlmAdapter';
import { evaluateAvailability } from './bookingRules';
import type { Booking } from '../types';

const baseRequest: ExplainRequest = {
  roomLabel: 'Room A101',
  start: 600,
  end: 660,
  isAvailable: false,
  reasonCode: 'overlap',
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test('explains an unavailable slot grounded in the given facts', async () => {
  const promise = explainAvailability(baseRequest);
  vi.advanceTimersByTime(500);
  const { explanation } = await promise;

  expect(explanation).toContain('Room A101');
  expect(explanation).toContain('10:00');
  expect(explanation).toContain('11:00');
});

test('explains an available slot', async () => {
  const promise = explainAvailability({ ...baseRequest, isAvailable: true, reasonCode: 'available' });
  vi.advanceTimersByTime(500);
  const { explanation } = await promise;

  expect(explanation).toContain('free');
});

test('simulates latency of about 500ms', async () => {
  let settled = false;
  const promise = explainAvailability(baseRequest).then((r) => {
    settled = true;
    return r;
  });

  await vi.advanceTimersByTimeAsync(499);
  expect(settled).toBe(false);

  await vi.advanceTimersByTimeAsync(1);
  expect(settled).toBe(true);
  await promise;
});

test('rejects empty room label before any latency', async () => {
  await expect(
    explainAvailability({ ...baseRequest, roomLabel: '' })
  ).rejects.toThrow(LlmAdapterError);
});

test('rejects oversized room label', async () => {
  await expect(
    explainAvailability({ ...baseRequest, roomLabel: 'x'.repeat(81) })
  ).rejects.toThrow(LlmAdapterError);
});

test('rejects invalid time range (start >= end, out of bounds, non-integer)', async () => {
  await expect(explainAvailability({ ...baseRequest, start: 700, end: 700 })).rejects.toThrow(LlmAdapterError);
  await expect(explainAvailability({ ...baseRequest, start: -5, end: 600 })).rejects.toThrow(LlmAdapterError);
  await expect(explainAvailability({ ...baseRequest, end: 1500 })).rejects.toThrow(LlmAdapterError);
  await expect(explainAvailability({ ...baseRequest, start: 10.5 })).rejects.toThrow(LlmAdapterError);
});

test('rejects unknown reason code', async () => {
  await expect(
    explainAvailability({ ...baseRequest, reasonCode: 'nonsense' as ExplainRequest['reasonCode'] })
  ).rejects.toThrow(LlmAdapterError);
});

test('explanations never exceed the 400 character cap', async () => {
  const cases: ExplainRequest[] = [
    baseRequest,
    { ...baseRequest, isAvailable: true, reasonCode: 'available' },
    { ...baseRequest, reasonCode: 'blocked' },
    { ...baseRequest, reasonCode: 'past' },
    { ...baseRequest, reasonCode: 'too_long' },
    { ...baseRequest, reasonCode: 'invalid' },
  ];

  for (const c of cases) {
    const promise = explainAvailability(c);
    vi.advanceTimersByTime(500);
    const { explanation } = await promise;
    expect(explanation.length).toBeLessThanOrEqual(400);
  }
});

test('fallback is deterministic, never throws, and names the checker verdict', () => {
  expect(fallbackExplanation(baseRequest)).toContain('Unavailable');
  expect(fallbackExplanation(baseRequest)).toBe(fallbackExplanation(baseRequest));
  expect(fallbackExplanation({ ...baseRequest, isAvailable: true, reasonCode: 'available' })).toContain('Available');
});

// --- Practice #11 required cases (1-8) -------------------------------------

/**
 * Helper: runs the REAL deterministic checker, derives the adapter request
 * from its verdict, gets the explanation, and asserts the verdict is intact.
 */
async function explainFromChecker(opts: {
  start: number;
  end: number;
  bookings: Booking[];
  currentTime: number;
  isBlocked: boolean;
}) {
  const checkerResult = evaluateAvailability(
    opts.start,
    opts.end,
    opts.bookings,
    opts.currentTime,
    opts.isBlocked
  );

  const reasonCode: ExplainRequest['reasonCode'] = checkerResult.available
    ? 'available'
    : resolveCode(checkerResult.reasons);

  const req: ExplainRequest = {
    roomLabel: 'Room A101',
    start: opts.start,
    end: opts.end,
    isAvailable: checkerResult.available,
    reasonCode,
  };

  const promise = explainAvailability(req);
  vi.advanceTimersByTime(500);
  const { explanation } = await promise;

  return { checkerResult, explanation, req };
}

function resolveCode(reasons: string[]): ExplainRequest['reasonCode'] {
  return resolveReasonCode({ available: false, reasons });
}

test('1. normal available case: checker says available, explanation agrees', async () => {
  const { checkerResult, explanation } = await explainFromChecker({
    start: 600,
    end: 660,
    bookings: [{ id: 'b1', title: 'Seminar', start: 480, end: 540 }],
    currentTime: 300,
    isBlocked: false,
  });

  expect(checkerResult.available).toBe(true);
  expect(explanation).toContain('free');
});

test('2. normal unavailable (overlap) case: explanation is grounded in the overlap', async () => {
  const { checkerResult, explanation } = await explainFromChecker({
    start: 600,
    end: 660,
    bookings: [{ id: 'b1', title: 'Lecture', start: 630, end: 690 }],
    currentTime: 300,
    isBlocked: false,
  });

  expect(checkerResult.available).toBe(false);
  expect(checkerResult.reasons.join(' ')).toContain('Lecture');
  expect(explanation).toContain('overlaps');
  expect(checkerResult.available).toBe(false);
});

test('3. blocked room case: explanation names the block, verdict unchanged', async () => {
  const { checkerResult, explanation } = await explainFromChecker({
    start: 600,
    end: 660,
    bookings: [],
    currentTime: 300,
    isBlocked: true,
  });

  expect(checkerResult.available).toBe(false);
  expect(explanation).toContain('blocked');
  expect(checkerResult.available).toBe(false);
});

test('4. invalid time case: adapter rejects, checker verdict stays authoritative', async () => {
  const checkerResult = evaluateAvailability(600, 600, [], 300, false);
  expect(checkerResult.available).toBe(false);

  // Adapter must refuse to explain an invalid interval
  await expect(
    explainAvailability({
      roomLabel: 'Room A101',
      start: 600,
      end: 600,
      isAvailable: checkerResult.available,
      reasonCode: 'invalid',
    })
  ).rejects.toThrow(LlmAdapterError);

  // The checker's original decision is untouched by the failed call
  expect(checkerResult.available).toBe(false);
});

test('5. past time case: explanation grounded in the past-slot reason', async () => {
  const { checkerResult, explanation } = await explainFromChecker({
    start: 120,
    end: 180,
    bookings: [],
    currentTime: 300,
    isBlocked: false,
  });

  expect(checkerResult.available).toBe(false);
  expect(checkerResult.reasons.join(' ').toLowerCase()).toContain('current time');
  expect(explanation).toContain('past');
  expect(checkerResult.available).toBe(false);
});

test('6. empty input and malformed reasonCode are rejected before latency', async () => {
  // Empty room label
  await expect(
    explainAvailability({ ...baseRequest, roomLabel: '' })
  ).rejects.toThrow(LlmAdapterError);
  await expect(
    explainAvailability({ ...baseRequest, roomLabel: '   ' })
  ).rejects.toThrow(LlmAdapterError);

  // Malformed reasonCode (simulates a corrupt or forged payload)
  await expect(
    explainAvailability({ ...baseRequest, reasonCode: 'make-it-available' as ExplainRequest['reasonCode'] })
  ).rejects.toThrow(LlmAdapterError);

  // Non-boolean verdict (type-level forgery attempt)
  await expect(
    explainAvailability({ ...baseRequest, isAvailable: 'yes' as unknown as boolean })
  ).rejects.toThrow(LlmAdapterError);
});

test('7. overly long input string is rejected (80-char room label cap)', async () => {
  await expect(
    explainAvailability({ ...baseRequest, roomLabel: 'x'.repeat(81) })
  ).rejects.toThrow(LlmAdapterError);

  // Exactly 80 chars is accepted
  const promise = explainAvailability({ ...baseRequest, roomLabel: 'x'.repeat(80) });
  vi.advanceTimersByTime(500);
  const { explanation } = await promise;
  expect(explanation.length).toBeGreaterThan(0);
});

test('8. simulated adapter failure falls back gracefully, checker verdict never overridden', async () => {
  // Run the real checker first
  const checkerResult = evaluateAvailability(600, 660, [], 300, false);
  expect(checkerResult.available).toBe(true);

  const req: ExplainRequest = {
    roomLabel: 'Room A101',
    start: 600,
    end: 660,
    isAvailable: checkerResult.available,
    reasonCode: 'available',
  };

  // Force the adapter to fail by passing an invalid payload — the same
  // path the UI would hit on a network timeout or malformed LLM response.
  const brokenReq = { ...req, roomLabel: '' } as ExplainRequest;

  let uiExplanation: string;
  try {
    await explainAvailability(brokenReq);
    uiExplanation = 'unreachable';
  } catch {
    uiExplanation = fallbackExplanation(req);
  }

  // Fallback names the checker's verdict verbatim and adds no new verdict
  expect(uiExplanation).toContain('Available');
  expect(uiExplanation).toContain('deterministic checker');

  // The deterministic decision is intact after the failure path
  expect(checkerResult.available).toBe(true);
  expect(evaluateAvailability(600, 660, [], 300, false).available).toBe(true);
});
