# Project memory

## Product intent & audience

- Monorepo with two independent codebases (do not couple):
  1. **Smart Campus Room Booking Checker** — React/TS web app checking room availability (blocked rooms, time conflicts, past times, duration limits).
  2. **Expense Tracker** — Python CLI library storing expenses in local JSON.

## Brand personality & voice

- Production-grade, non-cookie-cutter designs requested.
- Agent communication is precise and instructional (AGENTS.md style).

## Visual design & UX direction

- React app: JSX + Tailwind CSS classes, lucide-react icons, `@/` import alias → `src/`.
- UI components in `src/components/` must never re-implement rule logic.

## Decisions, constraints & rationale

- **Single source of truth:** `src/lib/bookingRules.ts` encodes availability rules (AC1–AC5); UI depends on its verdicts.
- **Mock LLM:** `src/lib/mockLlmAdapter.ts` may only explain verdicts, never alter availability results.
- **Legacy bridge:** `src/booking.js` is a thin boolean wrapper over `bookingRules.ts`; keep in sync, no logic added.
- **Python module:** `src/expense_tracker.py` — `load_expenses`, `save_expenses`, `add_expense`, `get_total`; tests via `unittest` in `tests/`.
- **Safe commands:** React — `npm run verify` (lint + typecheck + tests + build), `npx vitest run`. Python — `python3 -m unittest discover -s tests -v` (fallback `PYTHONPATH=src`).
- **Conventions:** PEP 8 + type hints + docstrings (Python, ≤100 chars); 2-space indent, single quotes, trailing commas, ESLint (TS). No "what" comments; pure logic in `src/lib/`.
- **Forbidden:** modifying secrets; destructive commands (`rm -rf`); unreviewed deps; semantic changes to `bookingRules.ts`; real network/API/DB writes; committing artifacts (`dist/`, `__pycache__/`, `expenses.json`, `node_modules/`); editing `docs/` specs.
- **Test policy:** run full suite before any change is considered done; new behavior needs new tests; regression test required for bug fixes; never weaken tests.
- **Open housekeeping:** add `__pycache__/` and `expenses.json` to `.gitignore` (currently missing).

## Open questions & assumptions

- Whether an `AGENTS.md` replace vs. merge strategy is finalized (existing file governs React app).
- Whether `docs/` review records need versioning or are immutable specs.