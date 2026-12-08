import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { splitDescent } from './26-splitDescent.ts';

const turns = [
  0, 0, 0, 1, 0,
  0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0,
  1, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 1, 0, 0, 0,
  -1, 0, 0, 0, -1, 0, 0, 0, -1, 0,
] as const;

test('Split Descent crosses the gap on the underside and returns to the upper face', () => {
  let game = newGame(splitDescent);
  const crossings: number[] = [];
  const clears: number[] = [];

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const previous = game;
    game = step(elapse(game, 220), turn);
    const head = game.snake[0];

    if (previous.snake[0].side !== head.side) {
      crossings.push(index + 1);
    }

    if (index === 16) {
      assert.deepEqual(previous.snake[0], { x: 7, z: 11, side: -1, dir: 1 });
      assert.deepEqual(head, { x: 11, z: 11, side: -1, dir: 1 });
    }

    if (game.pathProgress?.completed !== previous.pathProgress?.completed) {
      clears.push(index + 1);
    }
  }

  assert.deepEqual(crossings, [6, 29]);
  assert.deepEqual(clears, [5, 21, 28, 37, 47]);
  assert.equal(game.status, 'won');
});
