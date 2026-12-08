import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activateShield, elapse, newGame, step } from '../../rules/game.ts';
import { shieldRun } from './14-shieldRun.ts';

const turns = [
  0, 0, 0,
  1, 0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0,
  1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1,
  -1, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0,
] as const;

function play(count: number, useShield: boolean) {
  let game = newGame(shieldRun);

  for (const turn of turns.slice(0, count)) {
    game = step(elapse(game, 220), turn);
    if (useShield && game.shieldCharges > 0) {
      game = activateShield(game);
    }
  }

  return game;
}

test('Shield Run needs the shield to break the first three pyramids on its direct route', () => {
  const pickup = play(5, false);
  assert.equal(pickup.shieldCharges, 1);
  assert.equal(play(13, false).status, 'lost');

  const protectedRun = play(13, true);
  assert.equal(protectedRun.health, 3);
  assert.equal(protectedRun.pyramids.length, 2);

  const cleared = play(turns.length, true);
  assert.equal(cleared.status, 'won');
  assert.equal(cleared.pathProgress?.completed, 4);
  assert.equal(cleared.pyramids.length, 0);
  assert.equal(cleared.health, 1);
  assert.equal(cleared.shieldTimeMs, 0);
});
