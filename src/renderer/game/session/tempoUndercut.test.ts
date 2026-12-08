import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tempoUndercut } from '../../../game/levels/campaign/19-tempoUndercut.ts';
import { GameSession } from './GameSession.ts';

const turns = [
  0, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0,
  0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0,
  0, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0,
  1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0,
] as const;

test('Tempo Undercut changes pace immediately after each face flip', () => {
  const session = new GameSession([tempoUndercut]);
  session.start();
  const flips: string[] = [];
  const crossingTimes: number[] = [];
  let justFlipped = false;

  for (const turn of turns) {
    assert.equal(session.hud.mode, 'playing');
    const head = session.frame.current.snake[0];
    session.turn(turn);
    let elapsed = 0;
    while (session.frame.current.snake[0] === head && elapsed < 600) {
      session.advance(1);
      elapsed++;
    }

    const current = session.frame.current;
    assert.notEqual(current.snake[0], head);
    if (justFlipped) {
      crossingTimes.push(elapsed);
    }
    justFlipped = current.snake[0].side !== head.side;
    if (justFlipped) {
      flips.push(`${current.snake[0].side}:${current.terrainSpeed?.speed}`);
    }
  }

  session.advance(340);
  assert.deepEqual(flips, ['-1:slow', '1:fast']);
  assert.deepEqual(crossingTimes, [527, 179]);
  assert.equal(session.hud.mode, 'won');
  assert.equal(session.hud.pathsCleared, 4);
  assert.equal(session.hud.boost, 12);
});
