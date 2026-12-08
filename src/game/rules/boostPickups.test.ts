import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, type Level } from '../board/board.ts';
import { maxBoost, newGame, step } from './game.ts';
import { levels } from '../levels/levels.ts';

const base = levels[0];
const next = advance(base, base.start, 0);
assert.ok(next);

function fixture(kind: 'boost' | 'boostMax', side = next!.side) {
  const level: Level = {
    ...base,
    boostPickups: [{ ...next!, side, kind }],
    evolution: { timeLimitMs: 2000, target: 3, energyPower: 1, pathPower: 2, pathUnlockPickups: 1 },
  };

  return newGame(level);
}

test('Boost adds one charge and five points, without growing or draining Evolution', () => {
  const initial = fixture('boost');
  const game = step({ ...initial, boost: 3 });

  assert.equal(game.boost, 4);
  assert.equal(game.score, 5);
  assert.equal(game.snake.length, initial.snake.length);
  assert.equal(game.energy, initial.energy);
  assert.deepEqual(game.evolution, initial.evolution);
  assert.deepEqual(game.boostPickups, []);
  assert.equal(initial.boostPickups.length, 1);
});

test('Boost Max refills the shared bar after movement cost and scores 200', () => {
  const game = step({ ...fixture('boostMax'), boost: 2 }, 0, true);

  assert.equal(game.boost, maxBoost);
  assert.equal(game.score, 200);
  assert.deepEqual(game.boostPickups, []);
});

test('Boost cannot exceed the charge cap or be collected from the wrong face', () => {
  assert.equal(step(fixture('boost')).boost, maxBoost);
  const initial = fixture('boost', -1);
  const game = step(initial);

  assert.equal(game.boostPickups, initial.boostPickups);
  assert.equal(game.score, 0);
});
