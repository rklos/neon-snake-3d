import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { returnLoop } from './32-returnLoop.ts';

const turns = [
  0, 0, 0,
  0, 0, 0, 1, 0, 0, 0, 0,
  1, 0, 0, 0, -1, 0, 0, 0,
  0,
  0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 1, 0, 0,
  0,
  0, 0, 0, 0, -1, 0, 0, -1, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0,
] as const;

test('Return Loop clears two routes on each leg of the top-bottom-top loop', () => {
  let game = newGame(returnLoop);
  const clears: number[] = [];
  const faces: number[] = [];
  const crossings: number[] = [];

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const previous = game;
    game = step(elapse(game, 220), turn);
    const face = game.snake[0].side;

    if (previous.snake[0].side !== face) {
      crossings.push(index + 1);
    }

    if (game.pathProgress?.completed !== previous.pathProgress?.completed) {
      clears.push(index + 1);
      faces.push(face);
    }
  }

  assert.deepEqual(crossings, [20, 43]);
  assert.deepEqual(clears, [11, 19, 32, 42, 57, 77]);
  assert.deepEqual(faces, [1, 1, -1, -1, 1, 1]);
  assert.equal(game.status, 'won');
});
