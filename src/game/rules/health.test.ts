import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, type Level } from '../board/board.ts';
import { newGame, step } from './game.ts';
import { levels } from '../levels/levels.ts';

const base = levels[0];
const next = advance(base, base.start, 0);
assert.ok(next);

const level: Level = {
  ...base,
  energy: [next, ...base.energy],
  health: { initial: 2, max: 4, maxLength: 6 },
  evolution: { timeLimitMs: 2000, target: 3, energyPower: 1, pathPower: 2, pathUnlockPickups: 1 },
};

test('green energy restores one health and grows the snake up to its length cap', () => {
  const initial = newGame(level);
  assert.equal(initial.health, 2);
  const grown = step(initial);
  assert.equal(grown.health, 3);
  assert.equal(grown.snake.length, 6);
  assert.equal(grown.evolution?.remaining, 2);

  const atCap = step({ ...initial, snake: [...initial.snake, { ...initial.snake[4], z: 28 }], health: 4 });
  assert.equal(atCap.health, 4);
  assert.equal(atCap.snake.length, 6);
  assert.equal(atCap.evolution?.remaining, 2);
});

test('Energy Max restores health and awards 200 without affecting Evolution or boost', () => {
  const initial = newGame({ ...level, energy: base.energy, energyMax: [next] });
  const game = step({ ...initial, boost: 2 });

  assert.equal(game.health, 4);
  assert.equal(game.score, 200);
  assert.equal(game.boost, 2);
  assert.equal(game.snake.length, initial.snake.length);
  assert.deepEqual(game.evolution, initial.evolution);
  assert.deepEqual(game.energyMax, []);
  assert.equal(initial.energyMax.length, 1);
});
