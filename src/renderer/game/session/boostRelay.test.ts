import assert from 'node:assert/strict';
import { test } from 'node:test';
import { boostRelay } from '../../../game/levels/campaign/18-boostRelay.ts';
import { qualifiesForBonus } from '../../../game/rules/game.ts';
import { GameSession } from './GameSession.ts';

const turns = [
  0, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 0,
] as const;

function runRelay(withRefill: boolean) {
  const level = withRefill ? boostRelay : { ...boostRelay, boostPickups: [] };
  const session = new GameSession([level]);
  session.start();
  let duration = 1;

  for (const [index, turn] of turns.entries()) {
    if (session.hud.mode !== 'playing') {
      break;
    }

    const boosting = index >= 3 && session.hud.boost > 0;
    session.holdBoost(index >= 3);
    session.turn(turn);
    session.advance(duration);
    duration = index === 0 ? 219 : boosting ? 115 : 220;
  }

  session.advance(duration);

  return session;
}

test('Boost Relay clears before the deadline only with a refill on the tested route', () => {
  const refilled = runRelay(true);
  assert.equal(refilled.hud.mode, 'won');
  assert.equal(qualifiesForBonus(refilled.frame.current), true);
  assert.equal(refilled.hud.pathsCleared, 4);
  assert.equal(refilled.frame.current.boostPickups.length, 0);

  const noRefill = runRelay(false);
  assert.equal(noRefill.hud.mode, 'lost');
  assert.equal(noRefill.hud.pathsCleared, 3);
  assert.equal(noRefill.hud.seconds, 0);
});
