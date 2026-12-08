import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { seamDive } from './22-seamDive.ts';

const turns = [
  0, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0,
] as const;

test('Seam Dive wraps on the first route and moves below the board after the second', () => {
  let game = newGame(seamDive);

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const previous = game.snake[0];
    game = step(elapse(game, 220), turn);

    if (index === 15) {
      assert.deepEqual(previous, { x: 18, z: 7, side: 1, dir: 1 });
      assert.deepEqual(game.snake[0], { x: 0, z: 7, side: 1, dir: 1 });
    }

    if (index === 30) {
      assert.deepEqual(previous, { x: 10, z: 3, side: 1, dir: 1 });
      assert.deepEqual(game.snake[0], { x: 10, z: 3, side: -1, dir: 3 });
      assert.equal(game.pathProgress?.completed, 2);
    }
  }

  assert.equal(game.status, 'won');
  assert.equal(game.pathProgress?.completed, 4);
});
