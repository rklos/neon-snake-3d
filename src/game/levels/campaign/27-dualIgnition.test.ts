import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPathActive } from '../../objectives/powerPaths.ts';
import { elapse, newGame, step } from '../../rules/game.ts';
import { dualIgnition } from './27-dualIgnition.ts';

const turns = [
  0, 0, 0, -1, 0, 0, 1, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 0, -1, 0,
  1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0,
  -1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0,
  1, 0, 0, 0, -1, 0, -1, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, 0, 1, 0, -1, 0, 0, 0, 0, 0,
] as const;

test('Dual Ignition unlocks its five routes only after both Energy pickups', () => {
  let game = newGame(dualIgnition);
  assert.equal(isPathActive(game), false);

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    game = step(elapse(game, 220), turn);

    if (index === 2 || index === 8) {
      assert.equal(game.energy.length, index === 2 ? 1 : 0);
      assert.equal(isPathActive(game), index === 8);
      assert.equal(game.pathProgress?.completed, 0);
    }
  }

  assert.equal(game.status, 'won');
  assert.equal(game.pathProgress?.completed, 5);
});
