import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, qualifiesForBonus, step } from '../../rules/game.ts';
import { fivefold } from './24-fivefold.ts';

const turns = [
  0, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0,
  -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0,
  0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1, 0, 0,
  1, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0,
] as const;

test('Fivefold revisits earlier routes but wins only on the fifth clear', () => {
  let game = newGame(fivefold);
  const clears: number[] = [];

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const completed = game.pathProgress?.completed;
    game = step(elapse(game, 220), turn);

    if (game.pathProgress?.completed !== completed) {
      clears.push(index + 1);
    }
  }

  assert.deepEqual(clears, [15, 31, 45, 58, 79]);
  assert.equal(game.status, 'won');
  assert.equal(qualifiesForBonus(game), true);
  assert.equal(game.pathProgress?.completed, 5);
});
