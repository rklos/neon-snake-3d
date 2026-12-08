import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activateShield, elapse, newGame, step } from '../../rules/game.ts';
import { shieldRelay } from './25-shieldRelay.ts';

const turns = [
  0, 0, 0,
  1, 0, 0, 0, 0, 0, -1, 0, 0, 0,
  -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0,
  0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0,
  1, 0, 0, 0, -1, 0, 0, 0, -1, 0, 0,
] as const;

function play(activations: readonly number[]) {
  let game = newGame(shieldRelay);

  for (const [index, turn] of turns.entries()) {
    if (game.status !== 'playing') {
      break;
    }

    if (activations.includes(index)) {
      assert.equal(game.shieldCharges, 1);
      game = activateShield(game);
      assert.equal(game.shieldCharges, 0);
    }

    game = step(elapse(game, 220), turn);
  }

  return game;
}

test('Shield Relay clears both pyramid clusters with separately timed shields', () => {
  const cleared = play([13, 29]);
  assert.equal(cleared.status, 'won');
  assert.equal(cleared.pathProgress?.completed, 5);
  assert.equal(cleared.pyramids.length, 0);
  assert.equal(cleared.health, 2);

  const skippedFirst = play([29]);
  assert.equal(skippedFirst.status, 'lost');
  assert.equal(skippedFirst.pathProgress?.completed, 1);

  const skippedSecond = play([13]);
  assert.equal(skippedSecond.status, 'lost');
  assert.equal(skippedSecond.pathProgress?.completed, 2);

  const premature = play([4, 29]);
  assert.equal(premature.status, 'lost');
  assert.equal(premature.pathProgress?.completed, 1);
});
