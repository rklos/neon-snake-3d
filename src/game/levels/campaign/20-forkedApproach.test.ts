import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { forkedApproach } from './20-forkedApproach.ts';

const opening = [
  0, 0, 0,
  1, 0, 0, 0, -1, 0, 0, 0, 1, 0, 0,
  0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0,
] as const;
const finish = [0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0] as const;
const forward = [
  1, 0, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0,
  0, 0, ...finish,
] as const;
const reverse = [
  0, 0, -1, 1, 0,
  -1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 1, 0,
  -1, -1, ...finish,
] as const;

for (const { name, turns, entryAt, entryX, entryZ } of [
  { name: 'forward', turns: forward, entryAt: 6, entryX: 12, entryZ: 4 },
  { name: 'reverse', turns: reverse, entryAt: 5, entryX: 9, entryZ: 12 },
]) {
  test(`Forked Approach clears all four routes with the ${name} entry`, () => {
    let game = newGame(forkedApproach);

    for (const [index, turn] of [...opening, ...turns].entries()) {
      assert.equal(game.status, 'playing');
      game = step(elapse(game, 220), turn);

      if (index === opening.length + entryAt) {
        assert.equal(game.pathProgress?.completed, 2);
        assert.equal(game.snake[0].x, entryX);
        assert.equal(game.snake[0].z, entryZ);
      }
    }

    assert.equal(game.status, 'won');
    assert.equal(game.pathProgress?.completed, 4);
  });
}
