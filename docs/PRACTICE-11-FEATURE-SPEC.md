# Practice #11 — Feature Specification: "Explain Availability"

Project: Smart Campus Room Availability Checker (React/TypeScript/Vite)
Date: 2026-11-18

---

## User Story

> As a student, I want a short explanation of room availability so I understand the decision.

## Core Constraint (Non-Negotiable)

The deterministic rule engine is the **sole authority** on availability. The LLM is an
**explanation layer only**. It must NEVER decide availability, alter bookings, or modify
the outcome of `evaluateAvailability` in any way.

---

## 1. Architecture Flow

```
User clicks "Explain this result"
        |
        v
[1] Request Construction
    UI passes the ALREADY-COMPUTED CheckResult (from checkAvailabilityFromRoom)
    plus room context (name, building, blocked flag) to the adapter.
    No new availability decision is made here.
        |
        v
[2] Rule Engine (already executed, pure)
    src/lib/bookingRules.ts :: evaluateAvailability
    This ran BEFORE the user asked for an explanation.
    Its output (available: boolean, reasons: string[]) is the single
    source of truth handed to the LLM.
        |
        v
[3] LLM Adapter (src/lib/explain.ts)
    - Validates inputs (rejects empty/missing CheckResult).
    - Builds a STRICT prompt: "Explain this result. Do not invent
      bookings, change the verdict, or add availability claims."
    - Sends only the structured result (verdict, reasons, room facts).
    - Enforces a timeout (8 seconds) and validates the response shape.
        |
        v
[4] Response Assembly
    - On success: explanation text is displayed in a clearly labeled
      "AI-generated explanation" panel.
    - On ANY failure (timeout, empty response, malformed response,
      empty input): a deterministic template explanation is rendered
      instead, built directly from the CheckResult reasons.
        |
        v
[5] UI Render
    Availability badge (Available/Unavailable) is ALWAYS rendered from
    the rule engine result and is visually independent of the LLM panel.
```

Key properties:

- **One-way data flow:** the LLM receives a frozen snapshot of the rule output and
  returns prose. Nothing flows back into the checker.
- **No mutation:** the LLM response is never written to room data, bookings, or state
  that feeds `evaluateAvailability`.
- **Graceful degradation:** the feature can fail entirely and the user still receives
  a correct, template-based explanation.

## 2. Inputs and Outputs

### LLM Adapter Inputs

| Input | Type | Source | Validation |
|-------|------|--------|------------|
| `result` | `CheckResult` (`available: boolean`, `reasons: string[]`) | Rule engine output (already computed) | Must be present; `reasons` must be an array. Empty/missing rejects before any LLM call. |
| `room.name` | `string` | `src/data.ts` | Non-empty string. |
| `room.building` | `string` | `src/data.ts` | Non-empty string. |
| `room.blocked` | `boolean` | `src/data.ts` | Must be boolean. |
| `slot` | `{ startMin: number, endMin: number }` | UI time controls | Both integers, `0 <= start < end <= 1440`. |

### LLM Adapter Output

| Output | Type | Behavior |
|--------|------|----------|
| `explanation` | `string` | LLM prose on success; deterministic template text on failure. |
| `source` | `'llm' \| 'template'` | Tells the UI which fallback path produced the text, so it can be labeled honestly. |

### Hard Boundaries

- The adapter returns prose ONLY. It has no write access to bookings, rooms, or the
  availability verdict.
- The LLM never sees or produces booking mutations (no add/remove/sort of bookings).
- The UI availability badge never reads from the LLM response.

## 3. Acceptance Criteria (AC1-AC5)

### AC1 — Deterministic decision authority

The Available/Unavailable verdict shown to the user comes exclusively from
`evaluateAvailability`. The LLM output cannot change, override, or re-compute the
verdict. **Test:** run the checker and the explainer against a fixed room; the verdict
is identical whether or not the LLM call succeeds, fails, or returns contradictory text.

### AC2 — Grounded explanation

The generated explanation may reference ONLY facts present in the inputs: the verdict,
the rule-engine reasons, the overlapping booking titles (if any), the room name/building,
and the blocked flag. It must not invent bookings, availability windows, or policies.
**Test:** for a blocked room, an overlapping slot, and a free slot, the explanation
mentions only entities that appear in the `CheckResult` and room data.

### AC3 — Failure behavior (timeout, empty input, malformed response)

- If the LLM call times out (8 seconds), the adapter falls back to the deterministic
  template explanation built from `CheckResult.reasons`.
- If inputs are empty or invalid (missing result, empty reasons array on an
  unavailable verdict, empty room name), the adapter rejects the request BEFORE any
  network call and returns the template explanation.
- If the LLM response is empty or does not match the expected shape, the adapter
  discards it and returns the template explanation.
- In every failure case the user still sees a correct explanation and no error crash.
  **Test:** simulate timeout, empty input, and malformed responses; the rendered
  explanation is present, correct, and labeled `template`.

### AC4 — Users can distinguish generated text from confirmed status

The LLM explanation is rendered in a visually distinct panel labeled
"AI-generated explanation" and never inside, or styled as, the availability badge or
result panel. The confirmed status (Available/Unavailable) is always rendered
separately from the rule-engine result. **Test:** verify the DOM contains two distinct
regions — status badge (rule-derived) and explanation panel (source-labeled) — and
that the explanation panel visibly indicates whether the text was LLM-generated or
template fallback (AC3 tie-in).

### AC5 — Regressions are blocked by tests

The existing suite (58 tests) must continue to pass, proving the explainer introduced
no mutation of booking fixtures and no change to AC1-AC6 / F1-F5 behavior. New
regression tests must cover: adapter rejects empty input without a network call,
fallback text is used on failure, and `source` is reported correctly. **Test:** full
`npm run verify` passes; the AC5 no-mutation tests for `data.ts` fixtures are
unmodified and green.

---

## Traceability to Practice #10

| Practice #10 Risk | Relation to this feature |
|-------------------|--------------------------|
| R5 (no E2E/browser tests, score 4) | The explainer adds UI surface; component tests for the explanation panel partially narrow this gap. |
| R2 (malformed time parsing, score 2) | AC3 input validation on `slot` enforces the `0 <= start < end <= 1440` bounds at this feature's boundary. |
| Agent protocol (Section 6) | The LLM adapter is new code; per the protocol, it must be developed on an isolated branch with `npm run verify` evidence and human review before merge. |
