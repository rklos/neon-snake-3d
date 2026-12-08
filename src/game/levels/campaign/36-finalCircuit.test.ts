import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activateShield, elapse, newGame, qualifiesForBonus, step } from '../../rules/game.ts';
import { finalCircuit } from './36-finalCircuit.ts';

const turns = [
  0, 0, 0,
  0, 0, 0, 1, 0, 0, 0, 0,
  1, 0, 0, 0, -1, 0, 0, 0,
  0,
  0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0, 0,
  0, 0, 1, 0, 0,
  0,
  0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0,
  -1, 1, 0, 0, 0, 0, -1, 0, 1, 0, 0, 0, 0, 1, 0, 0,
] as const;

test('Final Circuit clears all seven routes with a Shield activation at the first crossing', () => {
  let game = newGame(finalCircuit);
  const crossings: number[] = [];

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const side = game.snake[0].side;
    if (index === 19) {
      assert.equal(game.shieldCharges, 1);
      game = activateShield(game);
    }

    game = step(elapse(game, 220), turn);
    if (game.snake[0].side !== side) {
      crossings.push(index + 1);
    }
  }

  assert.deepEqual(crossings, [20, 46]);
  assert.equal(game.pathProgress?.completed, 7);
  assert.equal(game.pyramids.length, 0);
  assert.equal(game.health, 1);
  assert.equal(game.status, 'won');
  assert.equal(qualifiesForBonus(game), true);
});

test('The same route runs out of Energy below the board without Shield', () => {
  let game = newGame(finalCircuit);

  for (const turn of turns.slice(0, 26)) {
    game = step(elapse(game, 220), turn);
  }

  assert.equal(game.health, 0);
  assert.equal(game.pathProgress?.completed, 2);
  assert.equal(game.snake[0].side, -1);
  assert.equal(game.status, 'lost');
});
