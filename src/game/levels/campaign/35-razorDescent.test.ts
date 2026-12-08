import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { razorDescent } from './35-razorDescent.ts';

const turns = [
  0, 0, 0,
  2, 0, 0, 0, -1, 0, 0, 0,
  -1, -1, 0, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, 0, -1, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, -1, 0,
  0,
  0, 0, 0, 0, 2, 0, 0, 0, 0, 0,
  1, 0, 0, 1, 0, 0, 0,
  1, 0, 0, 0, 1, 0, 0, 0, 0,
] as const;

test('Razor Descent clears seven routes and mirrors sharp turns after the crossing', () => {
  let game = newGame(razorDescent);
  const clears: number[] = [];
  const crossings: number[] = [];
  const sharpHeadings: number[][] = [];

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const previous = game;
    const from = previous.snake[0];
    game = step(elapse(game, 220), turn);
    const to = game.snake[0];

    if (from.side !== to.side) {
      crossings.push(index + 1);
    }

    if (turn === 2) {
      sharpHeadings.push([from.side, from.dir, to.dir]);
    }

    if (game.pathProgress?.completed !== previous.pathProgress?.completed) {
      clears.push(index + 1);
    }
  }

  assert.deepEqual(crossings, [38]);
  assert.deepEqual(sharpHeadings, [[1, 0, 2], [-1, 4, 2]]);
  assert.deepEqual(clears, [11, 21, 30, 37, 48, 55, 64]);
  assert.equal(game.status, 'won');
});
