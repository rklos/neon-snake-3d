import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { razorUndercut } from './21-razorUndercut.ts';

const turns = [
  0, 0, 0,
  2, 0, 0, 0, 0, -2, 0,
  -1, -1, 0, 0, 0, 0, 0, -2, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0,
  0, 0, 0, -2, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0,
  2, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0,
] as const;

test('Razor Undercut clears four routes, with sharp turns on both faces', () => {
  let game = newGame(razorUndercut);
  const flips: number[] = [];
  const sharpFaces = new Set<number>();

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const side = game.snake[0].side;
    if (Math.abs(turn) === 2) {
      sharpFaces.add(side);
    }

    game = step(elapse(game, 220), turn);
    if (game.snake[0].side !== side) {
      flips.push(index + 1);
    }
  }

  assert.deepEqual(flips, [11, 31]);
  assert.deepEqual(sharpFaces, new Set([1, -1]));
  assert.equal(game.status, 'won');
  assert.equal(game.pathProgress?.completed, 4);
});
