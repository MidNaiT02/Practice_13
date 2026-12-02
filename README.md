# Smart Campus Room Availability Checker (SE Assignment #04)

A responsive React + TypeScript application that allows students to check room availability on a fictional smart campus. This project is an evolution of the Assignment #03 prototype, extended with room filtering, a multi-room catalog, and a heavily refactored, testable codebase.

## Features

### Core Availability Rules (AC1 - AC6)
- **AC1:** Validates that start/end times are integer minutes after midnight (`0 <= start < end <= 1440`), and start is strictly after the current time.
- **AC2:** Enforces a maximum duration of 120 minutes (exactly 120 is allowed).
- **AC3:** Rejects all requests if the selected room is blocked.
- **AC4:** Rejects overlapping bookings (touching endpoints do not count as an overlap).
- **AC5:** Displays a clear Available/Unavailable result without mutating the existing booking data.
- **AC6:** Provides understandable validation feedback and a responsive, mobile-friendly layout.

### Room Filtering (F1 - F5)
- **F1:** Filter rooms by minimum capacity.
- **F2:** Filter rooms by required equipment (room must possess *all* selected items).
- **F3:** Blocked rooms are never reported as available.
- **F4:** Displays a clear empty state when no rooms match the selected filters.
- **F5:** Changing the selected room automatically refreshes the availability result based on that specific room's bookings.

## Tech Stack
- **Framework:** React 18
- **Language:** TypeScript
- **Build Tool:** Vite
- **Testing:** Vitest
- **Styling:** Tailwind CSS (or standard CSS based on project setup)

## Project Structure
The codebase has been refactored into distinct concerns for maintainability:
- `src/lib/bookingRules.ts`: Pure validation rules for AC1-AC6.
- `src/lib/roomFilters.ts`: Pure filtering logic for F1-F5.
- `src/lib/time.ts`: Time conversion helpers and shared constants (e.g., 1440 minutes).
- `src/lib/availability.ts`: Adapters connecting the rules to the UI.
- `src/data.ts`: Fictional room catalog and booking data.
- `src/components/`: UI components (RoomSelector, RoomFilters, Timeline, ResultPanel, etc.).
- `src/App.tsx`: Main state and layout.

## Setup and Installation

1. Clone the repository or extract the project folder.
2. Install the required dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. To run the full quality gate (lint, typecheck, tests, production build):
   ```bash
   npm run verify
   ```

## Running Tests

To run the full unit test suite (75 tests):

```bash
npm test
```
