import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scorePath } from './pathScoring.ts';
import type { PathProgress } from './powerPaths.ts';

const idle: PathProgress = { completed: 0, attempt: null };
const entered: PathProgress = { completed: 0, attempt: { direction: 1, visited: 1 } };
const partial: PathProgress = { completed: 0, attempt: { direction: 1, visited: 2 } };
const cleared: PathProgress = { completed: 1, attempt: null };

test('route payout uses the snake length at completion and raises the next multiplier up to five', () => {
  assert.deepEqual(scorePath(partial, cleared, 3, 2, 1), { points: 15, multiplier: 2 });
  assert.deepEqual(scorePath(partial, cleared, 3, 8, 2), { points: 120, multiplier: 3 });
  assert.deepEqual(scorePath(partial, cleared, 3, 20, 5), { points: 600, multiplier: 5 });
});

test('travel and partial routes award nothing, while an interrupted route resets the multiplier', () => {
  assert.deepEqual(scorePath(idle, idle, 3, 8, 3), { points: 0, multiplier: 3 });
  assert.deepEqual(scorePath(entered, partial, 3, 8, 3), { points: 0, multiplier: 3 });
  assert.deepEqual(scorePath(partial, entered, 3, 8, 3), { points: 0, multiplier: 1 });
  assert.deepEqual(scorePath(partial, idle, 3, 8, 3), { points: 0, multiplier: 1 });
});
