import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, type Level } from '../board/board.ts';
import { newGame, step } from './game.ts';
import { levels } from '../levels/levels.ts';

const base = levels[0];
const wall = advance(base, base.start, 0);
assert.ok(wall);

const level: Level = {
  ...base,
  health: { initial: 3, max: 4, maxLength: 8 },
  pyramids: [wall],
};

test('a pyramid breaks, costs Energy once and returns on restart', () => {
  const initial = newGame(level);
  const hit = step(initial);
  assert.equal(hit.status, 'playing');
  assert.deepEqual(hit.snake[0], wall);
  assert.equal(hit.health, 2);
  assert.deepEqual(hit.pyramids, []);
  assert.deepEqual(step({ ...initial, pyramids: hit.pyramids }).health, 3);
  assert.deepEqual(newGame(level).pyramids, [wall]);
});

test('a pyramid on the opposite face does not break or cause damage', () => {
  const opposite = { ...wall, side: -1 } as const;
  const hit = step(newGame({ ...level, pyramids: [opposite] }));
  assert.equal(hit.health, 3);
  assert.deepEqual(hit.pyramids, [opposite]);
});

test('depleted Energy loses the run, but a solid cube never admits the head', () => {
  const exhausted = step({ ...newGame(level), health: 1 });
  assert.equal(exhausted.status, 'lost');
  assert.equal(exhausted.health, 0);
  assert.deepEqual(exhausted.pyramids, []);

  const cube = newGame({ ...level, obstacles: [wall], pyramids: [] });
  const blocked = step(cube);
  assert.equal(blocked.status, 'lost');
  assert.equal(blocked.snake, cube.snake);
});
