import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, qualifiesForBonus, step } from '../../rules/game.ts';
import { hexCrown } from './30-hexCrown.ts';

const turns = [
  0, 0, 0,
  2, 0, 0, 0, 0, -1, 0, 0, -1, 0,
  -1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, -1, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, -1, 0, 0,
  -1, 0, 0, -1, 0, 0, 0, 1, 0,
] as const;

test('Hex Crown clears six routes on the upper face after a sharp entry turn', () => {
  let game = newGame(hexCrown);
  const clears: number[] = [];

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const completed = game.pathProgress?.completed;
    game = step(elapse(game, 220), turn);
    assert.equal(game.snake[0].side, 1);

    if (index === 3) {
      assert.deepEqual(game.snake[0], { x: 8, z: 7, side: 1, dir: 2 });
    }

    if (game.pathProgress?.completed !== completed) {
      clears.push(index + 1);
    }
  }

  assert.deepEqual(clears, [13, 23, 33, 40, 48, 57]);
  assert.equal(game.status, 'won');
  assert.equal(qualifiesForBonus(game), true);
});
