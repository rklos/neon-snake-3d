import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, type Level } from '../board/board.ts';
import { activateShield, elapse, newGame, step } from './game.ts';
import { levels } from '../levels/levels.ts';

const base = levels[0];
const pickup = advance(base, base.start, 0);
assert.ok(pickup);
const wall = advance(base, pickup, 0);
assert.ok(wall);

const level: Level = {
  ...base,
  health: { initial: 3, max: 4, maxLength: 8 },
  shield: { cells: [pickup], durationMs: 800 },
  pyramids: [wall],
};

test('collecting Shield awards 100 points and stores a charge without activating it', () => {
  const game = step(newGame(level));
  assert.equal(game.score, 100);
  assert.equal(game.shieldCharges, 1);
  assert.equal(game.shieldTimeMs, 0);
  assert.deepEqual(game.shieldPickups, []);
  assert.equal(step(game).health, 2);
});

test('active Shield protects Energy but does not stop a pyramid from breaking', () => {
  const game = activateShield(step(newGame(level)));
  assert.equal(game.shieldCharges, 0);
  assert.equal(game.shieldTimeMs, 800);
  const hit = step(elapse(game, 799));
  assert.equal(hit.health, 3);
  assert.deepEqual(hit.pyramids, []);
  assert.equal(step(elapse(game, 800)).health, 2);
});

test('Shield does not let the head enter a solid cube', () => {
  const game = activateShield(step(newGame({ ...level, obstacles: [wall], pyramids: [] })));
  const blocked = step(game);
  assert.equal(blocked.status, 'lost');
  assert.equal(blocked.snake, game.snake);
});
