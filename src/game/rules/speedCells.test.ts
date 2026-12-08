import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, type Level } from '../board/board.ts';
import { newGame, step } from './game.ts';
import { levels } from '../levels/levels.ts';

const base = levels[0];
const entry = advance(base, base.start, 0);
assert.ok(entry);

const level: Level = {
  ...base,
  speedCells: [{ ...entry, speed: 'fast', steps: 2 }],
};

test('a speed cell changes two travel intervals without spending charge or disappearing', () => {
  const start = newGame(level);
  const entered = step(start);
  assert.deepEqual(entered.terrainSpeed, { speed: 'fast', remaining: 2 });
  assert.equal(entered.boost, start.boost);
  assert.equal(entered.score, start.score);

  const left = step(entered);
  assert.deepEqual(left.terrainSpeed, { speed: 'fast', remaining: 1 });
  assert.equal(step(left).terrainSpeed, null);
  assert.equal(step(newGame(level)).terrainSpeed?.speed, 'fast');
});

test('speed cells only affect the face they are on', () => {
  const opposite: Level = { ...base, speedCells: [{ ...entry, side: -1, speed: 'slow', steps: 2 }] };
  assert.equal(step(newGame(opposite)).terrainSpeed, null);
});
