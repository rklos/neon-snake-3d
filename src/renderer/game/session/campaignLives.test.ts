import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Turn } from '../../../game/board/board.ts';
import { openingStages } from '../../../game/levels/openingStages.ts';
import { campaignBonuses } from '../../../game/levels/campaignBonuses.ts';
import { GameSession } from './GameSession.ts';

const clears: readonly (readonly Turn[])[] = [
  [0, 0, 0, 0, 0, 1, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, -1, 0, -1, 1, 0, 1, 0, 1, 0],
  [0, 0, 0, 1, 0, 0, -1, 0, -1, 1, -1, 0, -1, 0, 1, -1, 0],
  [0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 0, 0, 0, -1, 0, -1, 0, 1],
  [0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 0, 0, 0, -1, 0, -1, 0, 1, 0, 0, -1, -1, 1, -1, 0, -1, 1],
];

function clear(session: GameSession, turns: readonly Turn[], collect: boolean) {
  const route: readonly Turn[] = collect ? [-1, 1, 1, -1, ...turns.slice(2)] : turns;
  for (const turn of route) {
    const head = session.frame.current.snake[0];
    session.turn(turn);
    for (let time = 0; time <= 341 && session.frame.current.snake[0] === head; time++) {
      session.advance(1);
    }
    assert.notEqual(session.frame.current.snake[0], head);
  }
  session.advance(341);
  assert.equal(session.hud.mode, 'won');
}

test('the five optional NGAGE letters earn one campaign retry and restore with the checkpoint', () => {
  const session = new GameSession(openingStages, campaignBonuses);
  clears.forEach((turns, index) => {
    session.start();
    clear(session, turns, true);
    assert.equal(session.hud.lifeLetters, 'NGAGE'.slice(0, index + 1));
  });
  assert.deepEqual(session.lifeProgress, { letters: 'NGAGE', extraLives: 1 });

  const resumed = new GameSession(openingStages, campaignBonuses);
  resumed.continueFrom(session.nextCheckpoint ?? 0, session.lifeProgress);
  resumed.advance(60_000);
  assert.equal(resumed.hud.mode, 'playing');
  assert.equal(resumed.hud.levelName, openingStages[5].name);
  assert.equal(resumed.hud.extraLives, 0);
  assert.equal(resumed.frame.timeoutBurst, 0);
  resumed.advance(600);
  assert.equal(resumed.frame.timeoutBurst, null);
  resumed.advance(60_000);
  assert.equal(resumed.hud.mode, 'playing');
  assert.equal(resumed.frame.timeoutBurst, 0);
  resumed.advance(600);
  assert.equal(resumed.hud.extraLives, 0);
  assert.equal(resumed.frame.current.evolution?.timeLeftMs, openingStages[5].evolution?.timeLimitMs);
});

test('missing one letter does not grant a retry', () => {
  const session = new GameSession(openingStages, campaignBonuses);
  clears.forEach((turns, index) => {
    session.start();
    clear(session, turns, index !== 1);
  });
  assert.deepEqual(session.lifeProgress, { letters: 'NAGE', extraLives: 0 });
});
