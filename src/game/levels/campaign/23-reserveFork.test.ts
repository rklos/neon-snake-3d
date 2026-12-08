import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Turn } from '../../board/board.ts';
import { elapse, newGame, step } from '../../rules/game.ts';
import { reserveFork } from './23-reserveFork.ts';

const opening = [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0] as const;
const second = [-1, 0, 0, 0, 0, 0] as const;
const third = [1, 0, 0, 0, 0, 0, 0, -1, 0, 0] as const;
const finish = [-1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0] as const;

function play(turns: readonly Turn[]) {
  let game = newGame(reserveFork);

  for (const turn of turns) {
    assert.equal(game.status, 'playing');
    game = step(elapse(game, 220), turn);
  }

  return game;
}

test('Reserve Fork can be cleared with either refill, but the tested direct route loses', () => {
  const early = play([...opening, 0, -1, -1, 1, ...second.slice(2), ...third, ...finish]);
  const late = play([...opening, ...second, 0, 1, 1, -1, ...third.slice(2), ...finish]);
  const direct = play([...opening, ...second, ...third.slice(0, 9)]);

  assert.equal(early.status, 'won');
  assert.equal(early.health, 1);
  assert.deepEqual(early.energyMax, [{ x: 10, z: 10, side: 1, kind: 'energyMax' }]);
  assert.equal(late.status, 'won');
  assert.equal(late.health, 2);
  assert.deepEqual(late.energyMax, [{ x: 9, z: 3, side: 1, kind: 'energyMax' }]);
  assert.equal(direct.status, 'lost');
  assert.equal(direct.health, 0);
  assert.equal(direct.pathProgress?.completed, 2);
});
