import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { cutoutCircuit } from './29-cutoutCircuit.ts';

const turns = [
  0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 1, 0, 0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0,
  0, 0, 0, 1, 0, 0, 0, 0, 0,
  1, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0,
] as const;

test('Cutout Circuit clears all six routes without using Boost or changing faces', () => {
  let game = newGame(cutoutCircuit);
  const clears: number[] = [];
  const startBoost = game.boost;

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const completed = game.pathProgress?.completed;
    game = step(elapse(game, 220), turn);
    assert.equal(game.snake[0].side, 1);

    if (game.pathProgress?.completed !== completed) {
      clears.push(index + 1);
    }
  }

  assert.deepEqual(clears, [15, 22, 32, 43, 52, 64]);
  assert.equal(game.status, 'won');
  assert.equal(game.boost, startBoost);
});
