import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { rooms } from './data';

test('R3: AGENTS.md describes the actual multi-room scope', () => {
  const agents = readFileSync(resolve(__dirname, '../AGENTS.md'), 'utf-8');

  // The instruction file must not claim "one room"
  expect(agents).not.toMatch(/one room/i);

  // It should mention the multi-room scope
  expect(agents).toMatch(/multi-room/i);
});

test('R3: AGENTS.md documents the F1-F5 filter requirements', () => {
  const agents = readFileSync(resolve(__dirname, '../AGENTS.md'), 'utf-8');

  expect(agents).toMatch(/F1/);
  expect(agents).toMatch(/F2/);
  expect(agents).toMatch(/F3/);
  expect(agents).toMatch(/F4/);
  expect(agents).toMatch(/F5/);
});

test('R3: the room catalog has more than one room, matching AGENTS.md', () => {
  expect(rooms.length).toBeGreaterThan(1);
});
