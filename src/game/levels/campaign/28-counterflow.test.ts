import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance } from '../../board/board.ts';
import { elapse, newGame, step } from '../../rules/game.ts';
import { counterflow } from './28-counterflow.ts';

const turns = [
  0, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, 0, 0, 1, 0, 0,
  1, 0, 0, 0, 0, 0, 1, 0, -1, 0, 0,
] as const;

test('Counterflow wraps in opposite directions on the two faces', () => {
  let game = newGame(counterflow);
  const wraps: number[] = [];
  const flips: number[] = [];

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const from = game.snake[0];
    game = step(elapse(game, 220), turn);
    const to = game.snake[0];

    if (Math.abs(to.x - from.x) === 18) {
      wraps.push(index + 1);
      assert.equal(to.dir, from.side === 1 ? 1 : 3);
      assert.equal(to.side, from.side);
      assert.equal(advance(counterflow, { ...from, side: from.side === 1 ? -1 : 1 }, 0), null);
    }

    if (from.side !== to.side) {
      flips.push(index + 1);
    }
  }

  assert.deepEqual(wraps, [16, 41]);
  assert.deepEqual(flips, [30]);
  assert.equal(game.status, 'won');
  assert.equal(game.pathProgress?.completed, 5);
});
