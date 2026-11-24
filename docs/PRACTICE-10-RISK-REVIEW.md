# Practice Work #10 - Detailed Documentation

## 1. Title Block and Executive Summary

| Field | Value |
|-------|-------|
| **Assignment** | AI-Driven Software Engineering Practice #10 — Risk Review and Release Decision |
| **Project** | Smart Campus Room Availability Checker |
| **Tech Stack** | React 18, TypeScript, Vite, Vitest, Tailwind CSS |
| **AI Tool Used for Audit** | Claude / Bolt.new |
| **Date** | 2026-11-11 |

**Executive Summary:** A static source-code audit of the Smart Campus Room Availability Checker identified five risks across correctness, reliability, and agent-operations categories, with no confirmed security vulnerabilities. The two highest-scoring risks (R3: instruction-file contradiction at score 9, and R1: stale current time at score 6) were mitigated with minimal, targeted patches, and a bonus fix addressed R4 (missing test/verify scripts). All post-mitigation verification checks — lint, typecheck, tests (58 passed across 6 files), and production build — passed successfully, supporting a **CONDITIONAL GO** release decision pending manual UI verification.

> **Version Control Note:** This repository is not under git version control at the time of this report. In place of a commit hash, a unified diff (`docs/CHANGES.diff`) and a SHA-256 file-integrity manifest (`docs/FILE-HASHES.md`) are provided as evidence artifacts. If git is initialized later, the diff can be applied and committed to produce a verifiable commit hash.

---

## 2. Baseline and Agent-Readiness Audit

### Baseline Commands and Results

| Command | Purpose | Result |
|---------|---------|--------|
| `npm run lint` | ESLint static analysis | Passed |
| `npm run typecheck` | TypeScript type checking (`tsc --noEmit`) | Passed |
| `npm test` | Unit test execution (Vitest) | 52 tests passed across 4 test files (pre-mitigation baseline) |
| `npm run build` | Vite production build | Passed |

### Pre-Mitigation `package.json` Scripts

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "preview": "vite preview",
  "typecheck": "tsc --noEmit -p tsconfig.app.json"
}
```

**Observations:**

- No standard `test` script was present. Agents had to know to invoke `npx vitest run` manually.
- No combined `verify` or `ci` script existed to run all checks in a single command.
- The absence of these scripts increased the probability that a background agent would skip linting, type checking, or testing before reporting completion.

### Agent-Readiness Level Assignment

| Level | Description | Assigned |
|-------|-------------|----------|
| **Level 1 — Baseline** | Local lint, typecheck, test, and build all pass; no automation beyond manual invocation. | **Yes (Assigned)** |
| **Level 2 — Automated** | CI pipeline runs checks automatically on push/PR; results are visible to reviewers. | No |
| **Level 3 — Agent-Ready** | CI workflows (e.g., GitHub Actions), E2E browser tests, branch protection, and merge gates are in place. | No |

**Missing Evidence Required to Reach Level 3 (Agent-Ready):**

1. A CI workflow file (e.g., `.github/workflows/ci.yml`) that runs `npm run verify` on every push and pull request.
2. End-to-end browser tests that mount the application and exercise the full UI flow (room selection, filtering, availability feedback, responsive layout).
3. Branch protection rules preventing direct pushes to `main` and requiring status checks to pass before merge.
4. A documented merge-gate policy specifying the evidence a background agent must submit for human review.

---

## 3. Comprehensive Risk Review

### Risk Register

| ID | Category | Cause / Event / Consequence | Evidence | Likelihood (1-3) | Impact (1-3) | Score |
|----|----------|------------------------------|----------|------------------|--------------|-------|
| **R3** | Agent Ops / Maintainability | `AGENTS.md` states "one room" but `src/data.ts` contains four rooms with full filtering. A background agent following the instruction file may delete or simplify multi-room features, causing irreversible data loss. | Confirmed contradiction between `AGENTS.md` scope statement and actual implementation in `src/data.ts` / `src/App.tsx`. | 3 | 3 | **9** |
| **R1** | Correctness | `currentTime` in `src/App.tsx` is initialized once via `useState(getCurrentMinutes())` and never advances. A user who leaves the page open sees stale availability results and an inaccurate timeline marker. | Confirmed from source: no interval, subscription, or refresh mechanism updates `currentTime` after mount. | 3 | 2 | **6** |
| **R4** | Agent Ops | `package.json` lacks a standard `test` script and a combined verification command. Agents must guess `npx vitest run` and may skip linting or type checking. | Confirmed: no `test` or `verify` script in pre-mitigation `package.json`. | 3 | 2 | **6** |
| **R5** | Reliability / Test Coverage | No test mounts the page or exercises the UI flow. Existing tests cover only pure logic functions (booking rules, room filters, time conversion). UI regressions can pass the logic suite silently. | Confirmed: test files are exclusively unit tests for `lib/` functions; no component or E2E test exists. | 2 | 2 | **4** |
| **R2** | Correctness | `timeToMinutes()` in `src/lib/time.ts` splits on `:` but does not strictly validate `HH:MM` format or minute/hour ranges. Malformed strings like `"1:2"` or `"12:99"` may produce incorrect minute values. | Plausible: function logic confirmed; not reachable through the normal browser `type="time"` input in typical use. | 1 | 2 | **2** |

### Ranking by Score

| Rank | ID | Score | Status |
|------|----|-------|--------|
| 1 | R3 | 9 | Mitigated |
| 2 | R1 | 6 | Mitigated |
| 3 | R4 | 6 | Mitigated (bonus) |
| 4 | R5 | 4 | Accepted (residual) |
| 5 | R2 | 2 | Accepted (residual) |

### Discarded Hypotheses

During the initial AI-assisted review, several potential security vulnerabilities were considered, including DOM injection sinks (`dangerouslySetInnerHTML`, `innerHTML`), untrusted network requests (`fetch`, `XMLHttpRequest`), client-side storage access (`localStorage`, `sessionStorage`), open redirect vectors (`window.location`, `document.location`), and secret/credential exposure.

A source-level search across all `.ts`, `.tsx`, `.js`, and `.jsx` files confirmed **zero matches** for any of these patterns. The application uses no `fetch` calls, no database access, no authentication, no external API integration, and no client-side storage. All displayed data originates from static fictional fixtures in `src/data.ts`. React's built-in escaping handles the rendering of booking titles and room names safely.

**Conclusion:** The security vulnerability hypothesis was **discarded as unsupported**. No confirmed or plausible security defect was identified in the reviewed source code. This classification was based on direct source inspection, not on assumption.

---

## 4. Mitigation and Code Patches (Deep Dive)

### R3 — AGENTS.md Scope Contradiction (Score 9)

**Engineering Rationale:** `AGENTS.md` is the first file a background agent reads when operating on this repository. An incorrect scope statement ("one room") in a multi-room project creates a high-probability, high-impact failure mode: the agent may "fix" the project by removing rooms, filters, or related components, believing it is correcting a deviation from the specification. The fix is a text-only change that eliminates the contradiction and documents the full set of acceptance criteria (AC1-AC6 and F1-F5) so agents have an accurate contract.

**Before (`AGENTS.md`):**

```markdown
## Project
Smart Campus room availability checker; one room, fictional data.

## Constraints
Preserve AC1-AC6 strictly; no backend, login or booking creation.
- AC1: Reject start >= end and requests in the past.
- AC2: Enforce maximum duration of 120 minutes (exactly 120 is allowed).
- AC3: Reject a blocked room.
- AC4: Reject overlaps; allow bookings that only touch at endpoints.
- AC5: Return Available/Unavailable without mutating booking data (no push/splice/sort).
- AC6: Preserve clear UI feedback on desktop and mobile.

## Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns.
Do not mutate booking fixtures; keep responsive UI feedback.

## Verification
Run existing tests and add focused regression tests.
Report changed files, rationale and test evidence.
```

**After (`AGENTS.md`):**

```markdown
## Project
Smart Campus room availability checker; multi-room catalog with filtering, fictional data.

## Constraints
Preserve AC1-AC6 and F1-F5 strictly; no backend, login or booking creation.
- AC1: Reject start >= end and requests in the past.
- AC2: Enforce maximum duration of 120 minutes (exactly 120 is allowed).
- AC3: Reject a blocked room.
- AC4: Reject overlaps; allow bookings that only touch at endpoints.
- AC5: Return Available/Unavailable without mutating booking data (no push/splice/sort).
- AC6: Preserve clear UI feedback on desktop and mobile.
- F1: Filter rooms by minimum capacity (attendees).
- F2: Filter rooms by required equipment (room must have all selected items).
- F3: Blocked rooms are never reported as available, even when they match filters.
- F4: Display a clear empty state when no rooms match the selected filters.
- F5: Changing the selected room automatically refreshes availability based on that room's bookings.

## Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns.
Do not mutate booking fixtures; keep responsive UI feedback.

## Verification
Run `npm test` (alias for `npx vitest run`) to execute the full suite.
Run `npm run verify` to run lint, typecheck, tests, and build in one pass.
Report changed files, rationale and test evidence.
```

**Regression Test (`src/agents-md.test.ts`):**

A new test file was created to assert that `AGENTS.md` remains consistent with the actual project scope. The test verifies:

1. `AGENTS.md` does **not** contain the phrase "one room" (case-insensitive).
2. `AGENTS.md` contains the phrase "multi-room".
3. `AGENTS.md` documents all five filter requirements (F1 through F5).
4. The room catalog in `src/data.ts` contains more than one room.

This test prevents regression: if a future agent rewrites `AGENTS.md` to say "one room," the test will fail and block the change.

---

### R1 — Stale Current Time (Score 6)

**Engineering Rationale:** The original code initialized `currentTime` once at mount using `useState(getCurrentMinutes())`. Without a refresh mechanism, the value becomes stale the moment a minute passes. This means a user who keeps the tab open can be shown an availability result that does not reflect the real current time — for example, a slot that was valid at page load but has since entered the past.

The fix introduces a custom React hook, `useCurrentTime()`, that:

1. Initializes `currentTime` with the real wall-clock time at mount.
2. Sets a `setInterval` timer to refresh `currentTime` every 60 seconds (1 minute), matching the granularity of the application's time model.
3. Cleans up the interval on unmount via the `useEffect` return function, preventing memory leaks.
4. Preserves the ability to manually set the time (used by the **Now** button and manual time input) via a `manualSet` callback.

The hook is extracted into `src/lib/useCurrentTime.ts` rather than inlined in `App.tsx` to keep `App.tsx` focused on layout and state composition, and to make the hook independently testable.

**Before (`src/App.tsx`):**

```tsx
import { useState, useMemo } from 'react';
import { timeToMinutes, getCurrentMinutes } from './lib/time';
...
const [currentTime, setCurrentTime] = useState(getCurrentMinutes());
```

**After (`src/App.tsx`):**

```tsx
import { useState, useMemo } from 'react';
import { timeToMinutes } from './lib/time';
import { useCurrentTime } from './lib/useCurrentTime';
...
const [currentTime, setCurrentTime] = useCurrentTime();
```

**New File (`src/lib/useCurrentTime.ts`):**

```tsx
import { useState, useEffect, useCallback } from 'react';
import { getCurrentMinutes } from './time';

const REFRESH_INTERVAL_MS = 60_000;

export function useCurrentTime(): [number, (value: number) => void] {
  const [currentTime, setCurrentTime] = useState(getCurrentMinutes);

  useEffect(() => {
    const id = setInterval(() => {
      setCurrentTime(getCurrentMinutes());
    }, REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const manualSet = useCallback((value: number) => {
    setCurrentTime(value);
  }, []);

  return [currentTime, manualSet];
}
```

**Regression Test (`src/lib/useCurrentTime.test.ts`):**

A new test file was created using fake timers (`vi.useFakeTimers`) and `renderHook` from `@testing-library/react`. The tests verify:

1. `currentTime` auto-refreshes after the 60-second interval elapses (and does not refresh before it).
2. Manual time setting still works alongside the auto-refresh mechanism.
3. The interval is cleaned up on unmount (no memory leak).

---

### R4 — Missing Test/Verify Scripts (Score 6, Bonus Fix)

**Before (`package.json`):**

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "preview": "vite preview",
  "typecheck": "tsc --noEmit -p tsconfig.app.json"
}
```

**After (`package.json`):**

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "test": "vitest run",
  "preview": "vite preview",
  "typecheck": "tsc --noEmit -p tsconfig.app.json",
  "verify": "npm run lint && npm run typecheck && npm run test && npm run build"
}
```

**Engineering Rationale:** The `test` script provides the standard `npm test` entry point that agents and CI systems expect. The `verify` script chains all four quality gates — lint, typecheck, test, and build — into a single command, eliminating the possibility that an agent or developer skips a check. The `AGENTS.md` verification section was updated to reference these commands directly.

---

## 5. Verification and Test Execution

### Post-Mitigation Verification Commands

After applying the patches for R3, R1, and R4, the following commands were executed:

| Command | Checks Performed | Result |
|---------|-------------------|--------|
| `npx vitest run` | Unit and regression tests | 6 test files passed, 58 tests passed (52 baseline + 6 new regression tests) |
| `npm run verify` | Lint → Typecheck → Tests → Build | All 4 checks passed successfully |

### Evidence Artifacts

Since this repository is not under git version control, the following artifacts substitute for a commit hash and `git diff`:

| Artifact | Path | Purpose |
|----------|------|---------|
| Unified diff | `docs/CHANGES.diff` | Manual diff showing all before/after changes across the 6 affected files. |
| File-hash manifest | `docs/FILE-HASHES.md` | SHA-256 hashes of all post-mitigation changed files for integrity verification. |

To verify file integrity, reproduce the hashes:

```bash
sha256sum AGENTS.md package.json src/App.tsx src/lib/useCurrentTime.ts src/lib/useCurrentTime.test.ts src/agents-md.test.ts
```

### Real Terminal Output (`npm run verify`)

```
> vite-react-typescript-starter@0.0.0 verify
> npm run lint && npm run typecheck && npm run test && npm run build


> vite-react-typescript-starter@0.0.0 lint
> eslint .


> vite-react-typescript-starter@0.0.0 typecheck
> tsc --noEmit -p tsconfig.app.json


> vite-react-typescript-starter@0.0.0 test
> vitest run


 RUN  v2.1.9 /home/project

 ✓ src/bookingRules.test.ts (18 tests) 5ms
 ✓ src/roomFilters.test.ts (14 tests) 6ms
 ✓ src/bookins.test.js (17 tests) 4ms
 ✓ src/bugs.test.js (3 tests) 2ms
 ✓ src/agents-md.test.ts (3 tests) 2ms
 ✓ src/lib/useCurrentTime.test.ts (3 tests) 17ms

 Test Files  6 passed (6)
      Tests  58 passed (58)
   Start at  08:00:10
   Duration  1.75s (transform 91ms, setup 0ms, collect 226ms, tests 37ms, environment 483ms, prepare 373s)


> vite-react-typescript-starter@0.0.0 build
> vite build

vite v5.4.8 building for production...
transforming...
Browserslist: caniuse-lite is outdated. Please run:
  npx update-browserslist-db@latest
  Why you should do it regularly: https://github.com/browserslist/update-db#readme
✓ 1580 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   1.00 kB │ gzip:  0.49 kB
dist/assets/index-BToa5GmK.css   18.40 kB │ gzip:  4.15 kB
dist/assets/index-CmdEDkd-.js   165.31 kB │ gzip: 51.96 kB
✓ built in 2.04s

(exit 0)
```

### Verification Rationale

The `npm run verify` command was added to `package.json` specifically to address R4 — the risk that agents skip checks. By chaining `lint`, `typecheck`, `test`, and `build` with `&&`, the command ensures that if any single check fails, the sequence halts and the failure is surfaced. This command is referenced in `AGENTS.md` as the canonical verification step for background agents.

### Files Changed

| File | Change Type | Purpose |
|------|-------------|---------|
| `AGENTS.md` | Modified | Corrected scope from "one room" to "multi-room catalog with filtering"; added F1-F5 constraints; updated verification instructions. |
| `src/App.tsx` | Modified | Replaced `useState(getCurrentMinutes())` with `useCurrentTime()` hook. |
| `src/lib/useCurrentTime.ts` | Created | Custom hook with 60-second auto-refresh interval and manual-set support. |
| `src/lib/useCurrentTime.test.ts` | Created | Regression tests for the auto-refresh hook (3 tests). |
| `src/agents-md.test.ts` | Created | Regression tests for AGENTS.md scope consistency (3 tests). |
| `package.json` | Modified | Added `test` and `verify` scripts. |

---

## 6. Background Agent Protocol (Task #09)

### Asynchronous Agent Operation Policy

This section defines the rules under which a background AI agent may operate on this repository asynchronously (e.g., overnight) without direct human supervision.

### Branch Isolation

| Requirement | Specification |
|-------------|---------------|
| Branch naming | `agent/<task-description>` (e.g., `agent/fix-filters`) |
| Base branch | Must branch from the latest `main` |
| Merge target | Pull request to `main`; **never** push directly to `main` |
| Concurrent agents | Each agent must use a uniquely named branch |

### Permitted Actions

1. **Read** any file in the repository to understand context.
2. **Run** `npm run verify` to execute lint, typecheck, tests, and build.
3. **Run** `npm install` if dependencies are already declared in `package.json`.
4. **Modify** files within `src/lib/`, `src/components/`, and `src/` that are directly relevant to the assigned task.
5. **Create** new test files following the existing `*.test.ts` convention.

### Prohibited Actions

1. **No modifying core AC1-AC6 logic** in `src/lib/bookingRules.ts` or `src/lib/availability.ts` without explicit human authorization.
2. **No pushing to `main`** — all changes must go through a pull request.
3. **No adding dependencies** to `package.json` without human review and approval.
4. **No deleting files** unless the deletion is the explicit task objective.
5. **No modifying `AGENTS.md`** — this file is the agent contract and is human-controlled.
6. **No disabling or skipping tests** — all existing tests must continue to pass.

### Mandatory Evidence Gate

Before a pull request from a background agent can be merged, the following evidence must be submitted:

| Evidence | Format | Requirement |
|----------|--------|-------------|
| **Diff** | Unified diff of all changed files (see `docs/CHANGES.diff` as the template for this release) | Must show only task-relevant changes; no unrelated refactoring. |
| **File hashes** | SHA-256 hashes of all changed files (see `docs/FILE-HASHES.md` as the template) | Post-mitigation integrity verification in place of a commit hash. |
| **Test output** | Full terminal output of `npm run verify` | Must show all checks passing (lint, typecheck, test, build). |
| **Change log** | Human-readable summary of what was changed and why | Must reference the risk ID or task number being addressed. |
| **Human review** | Code review by a human engineer | Mandatory before merge approval. No auto-merge. |

### Merge Criteria

A pull request from a background agent may be merged only when **all** of the following are true:

1. `npm run verify` passes with zero errors.
2. No prohibited files have been modified.
3. No new dependencies have been added without approval.
4. The diff has been reviewed and approved by a human engineer.
5. The change log clearly states the risk ID or task being addressed.

---

## 7. Release Decision

### Decision: **CONDITIONAL GO**

### Justification

The release decision is based on the intersection of the Risk Register scores, the mitigation status of each risk, and the post-mitigation verification results.

**Factors supporting GO:**

- **R3 (Score 9) — Mitigated:** The highest-scoring risk, which could cause irreversible feature loss by background agents, has been eliminated. `AGENTS.md` now accurately describes the multi-room scope and documents all F1-F5 requirements. A regression test (`src/agents-md.test.ts`) prevents future reversion.
- **R1 (Score 6) — Mitigated:** The stale current-time defect, which produced incorrect availability results for users who leave the page open, has been fixed with an auto-refresh hook. A regression test (`src/lib/useCurrentTime.test.ts`) verifies the refresh behavior and cleanup.
- **R4 (Score 6) — Mitigated:** The missing `test` and `verify` scripts have been added, reducing the probability that future agents or developers skip quality checks.
- **All verification checks pass:** Lint, typecheck, tests (58 passed across 6 files), and production build all completed successfully via `npm run verify`.

**Factors requiring the "Conditional" qualifier:**

- **R5 (Score 4) — Not mitigated:** No automated browser or end-to-end test exists. The current test suite covers only pure logic functions. UI regressions (broken room selection, missing filter behavior, layout failures on mobile) would not be detected by the existing tests. **Manual UI verification at desktop and mobile widths is required before production deployment.**
- **R2 (Score 2) — Not mitigated:** The `timeToMinutes()` parser accepts malformed time strings. This is not reachable through the normal browser `type="time"` input but remains a boundary weakness if the function is called from a different context in the future.

**Release condition:** Manual UI testing must be performed covering the following scenarios before the release is promoted from conditional to full GO:

1. Selecting a room updates the displayed availability result.
2. Applying capacity and equipment filters changes the room list correctly.
3. No matching rooms shows the empty state (F4).
4. Invalid, blocked, overlapping, and valid time slots show the correct visible feedback (AC6).
5. The current-time marker advances automatically after one minute with the page open.
6. The layout is usable at both desktop and narrow mobile viewport widths.

---

## 8. Residual Risks and Missing Evidence

The following risks were not mitigated in this release cycle and are accepted as known limitations. They are documented here for traceability and for prioritization in the next development cycle.

| ID | Score | Risk | Residual Status | Rationale for Acceptance | Recommended Next Step |
|----|-------|------|-----------------|--------------------------|----------------------|
| **R5** | 4 | No automated browser/E2E tests. UI regressions pass the logic suite silently. | Accepted | The current test suite provides strong coverage of the pure validation and filtering logic (AC1-AC5, F1-F5). The risk of a UI regression going undetected is moderate but not critical for a prototype application with no backend. Manual UI verification serves as an interim control. | Add component-level tests using `@testing-library/react` to mount `App` and exercise room selection, filtering, empty state, and availability feedback. Add a Playwright or Cypress E2E test for the full user flow. |
| **R2** | 2 | `timeToMinutes()` accepts malformed strings (e.g., `"1:2"`, `"12:99"`). | Accepted | The function is only called from `src/App.tsx` with values sourced from a browser `type="time"` input, which enforces `HH:MM` format. The likelihood of malformed input reaching the function through normal use is low (likelihood = 1). | Add strict format validation to `timeToMinutes()` (require exactly two numeric parts, hours 0-23, minutes 0-59) and add unit tests for malformed inputs. |

### Missing Evidence for Level 3 (Agent-Ready) Upgrade

The following evidence is still required to upgrade the repository from Level 1 (Baseline) to Level 3 (Agent-Ready):

1. **CI workflow file** (e.g., `.github/workflows/ci.yml`) that runs `npm run verify` on every push and pull request.
2. **E2E test suite** that mounts the application in a browser and exercises the complete user flow.
3. **Branch protection rules** on `main` requiring passing CI checks before merge.
4. **Documented merge-gate policy** in the repository (beyond the protocol in Section 6) integrated with the CI system.

---

*End of Report — Practice Work #10*
