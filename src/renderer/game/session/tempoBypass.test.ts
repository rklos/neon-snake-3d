import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tempoBypass } from '../../../game/levels/campaign/31-tempoBypass.ts';
import { GameSession } from './GameSession.ts';

const opening = [0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 1, 0] as const;
const finish = [
  0, 0, 0, 0, -1, 0, 0,
  1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0,
] as const;

function run(useBypass: boolean) {
  const session = new GameSession([tempoBypass]);
  const entry = useBypass ? [-1, 1, 1, 0] as const : [0, 1] as const;
  let elapsed = 0;
  let fastIntervals = 0;
  session.start();

  for (const turn of [...opening, ...entry, ...finish]) {
    const head = session.frame.current.snake[0];
    session.turn(turn);
    let duration = 0;
    while (session.frame.current.snake[0] === head && duration < 340) {
      session.advance(1);
      duration++;
    }

    assert.notEqual(session.frame.current.snake[0], head);
    elapsed += duration;
    fastIntervals += Number(duration === 115);
  }

  session.advance(220);
  assert.equal(session.hud.mode, 'won');
  assert.equal(session.hud.pathsCleared, 6);
  assert.equal(session.hud.boost, 12);

  return { elapsed, fastIntervals };
}

test('Tempo Bypass trades two extra moves for a faster finish without manual Boost', () => {
  const direct = run(false);
  const bypass = run(true);

  assert.equal(direct.fastIntervals, 0);
  assert.equal(bypass.fastIntervals, 7);
  assert.equal(direct.elapsed - bypass.elapsed, 295);
});
