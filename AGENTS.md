# AGENTS.md — Agent & Contributor Rules

## 1. Project Purpose & Architecture

This repository contains **two independent codebases**. Do not couple them.

### A. Smart Campus Room Booking Checker (TypeScript/React)
- **Purpose:** Multi-room catalog with filtering; web app that checks whether a
  campus room can be booked (blocked rooms, time conflicts, past times,
  duration limits).
- **Entry point:** `index.html` → `src/main.tsx` → `src/App.tsx`.
- **Core logic:** `src/lib/bookingRules.ts` is the single source of truth for
  availability rules (AC1–AC6). UI components in `src/components/` must never
  re-implement rule logic.
  - AC1: Reject start >= end and requests in the past.
  - AC2: Enforce maximum duration of 120 minutes (exactly 120 is allowed).
  - AC3: Reject a blocked room.
  - AC4: Reject overlaps; allow bookings that only touch at endpoints.
  - AC5: Return Available/Unavailable without mutating booking data.
  - AC6: Preserve clear UI feedback on desktop and mobile.
  - F1: Filter rooms by minimum capacity (attendees).
  - F2: Filter rooms by required equipment (room must have all selected items).
  - F3: Blocked rooms are never reported as available, even when they match filters.
  - F4: Display a clear empty state when no rooms match the selected filters.
  - F5: Changing the selected room automatically refreshes availability.
- **LLM explanation:** `src/lib/mockLlmAdapter.ts` simulates an LLM. It may
  only *explain* a checker verdict — it must never change availability results.
- **Legacy bridge:** `src/booking.js` is a thin boolean wrapper over
  `bookingRules.ts`. Keep it in sync but do not add logic to it.

### B. Expense Tracker (Python)
- **Purpose:** CLI library that stores expenses in a local JSON file.
- **Module:** `src/expense_tracker.py` (`load_expenses`, `save_expenses`,
  `add_expense`, `get_total`).
- **Tests:** `tests/test_expense_tracker.py` (Python `unittest`).

## 2. Setup & Safe Commands

```bash
# React app — install dependencies (first time only)
npm install

# React app — run the full gate: lint + typecheck + all tests + build
npm run verify

# React app — tests only
npx vitest run

# Python tool — run tests from the repository ROOT
python3 -m unittest discover -s tests -v
# (If the import fails, run with src on the path:)
PYTHONPATH=src python3 -m unittest discover -s tests -v

# Python — install dev dependencies
pip install -r requirements.txt
```

Only the commands above are considered safe, verified entry points. Do not
invent or "improve" commands without updating this file in the same change.

## 3. Coding Conventions

- **Python:** Follow PEP 8. Use type hints on all public functions. Docstrings
  for every public function. Maximum line length 100 characters. No mutable
  default arguments. Validate inputs at the boundary (`add_expense` must reject
  non-positive amounts and empty/None categories).
- **TypeScript/React:** Existing conventions win — match neighboring files.
  2-space indent, single quotes, trailing commas (enforced by ESLint).
  Pure logic belongs in `src/lib/`, not in components. Use `@/` path alias
  for cross-module imports. Icons come from `lucide-react`.
- **Both:** No comments explaining *what* code does — only non-obvious *why*
  (constraints, bug workarounds). No dead code, no commented-out blocks.

## 4. Test Expectations

- **Run the full test suite before considering any change done.** For React
  changes, `npm run verify` must pass (lint, typecheck, tests, build).
  For Python changes, the unittest command in §2 must pass.
- **New behavior requires new tests.** Bug fixes require a regression test
  that fails before the fix and passes after.
- **Tests must be isolated.** Python tests must never read or write the real
  `expenses.json` — use temporary files and clean up in `tearDown`.
- **Never weaken a test to make it pass.** If a test fails, fix the code or
  explicitly discuss the change first.
- Do not commit while any test, lint, or typecheck failure is unresolved.

## 5. Forbidden Actions

- **NO modifying, deleting, or committing secrets** — no `.env` contents,
  API keys, tokens, or credentials in code, tests, or fixtures.
- **NO destructive shell commands** — no `rm -rf`, no force-deleting files,
  no dropping or overwriting data files you did not create.
- **NO unreviewed dependency additions** — do not add npm or pip packages
  without explicit approval. Never run `npm install` / `pip install` for
  packages not already pinned in `package.json` / `requirements.txt`.
- **NO changes to `bookingRules.ts` semantics** unless the task explicitly
  asks for a rule change; the checker is the authority the UI depends on.
- **NO real network calls, API keys, or database writes** in this project —
  the LLM adapter is a mock by design.
- **NO committing generated artifacts** — `dist/`, `__pycache__/`,
  `expenses.json`, `node_modules/` stay out of version control.
- **NO editing files under `docs/`** (assignment specs and review records)
  unless the task explicitly requests it.
