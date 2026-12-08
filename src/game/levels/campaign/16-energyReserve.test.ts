import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Turn } from '../../board/board.ts';
import { elapse, newGame, step } from '../../rules/game.ts';
import { energyReserve } from './16-energyReserve.ts';

const opening = [0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0] as const;
const refillDetour = [0, -1, -1] as const;
const secondRoute = [0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0] as const;
const thirdRoute = [-1, 0, 0, 0, -1, 0, 0, 0, 0, 0, -1, 0, -1, 0, 0] as const;
const lastRoute = [-1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0] as const;

function play(turns: readonly Turn[]) {
  let game = newGame(energyReserve);

  for (const turn of turns) {
    assert.equal(game.status, 'playing');
    game = step(elapse(game, 220), turn);
  }

  return game;
}

test('Energy Reserve trades a short detour for enough Energy to finish the four routes', () => {
  const direct = play([...opening, -1, ...secondRoute, ...thirdRoute.slice(0, 6)]);
  assert.equal(direct.status, 'lost');
  assert.equal(direct.health, 0);
  assert.equal(direct.pathProgress?.completed, 2);

  const refilled = play([...opening, ...refillDetour]);
  assert.equal(refilled.health, 6);
  assert.equal(refilled.energyMax.length, 0);
  assert.equal(refilled.pathProgress?.completed, 1);

  const cleared = play([
    ...opening, ...refillDetour, 1, ...secondRoute.slice(1), ...thirdRoute, ...lastRoute,
  ]);
  assert.equal(cleared.status, 'won');
  assert.equal(cleared.pathProgress?.completed, 4);
  assert.equal(cleared.pyramids.length, 0);
  assert.equal(cleared.health, 1);
});
