import assert from 'node:assert/strict';
import { test } from 'node:test';
import { maxBoost, step } from '../../../game/rules/game.ts';
import { levels } from '../../../game/levels/levels.ts';
import { openingStages } from '../../../game/levels/openingStages.ts';
import { GameSession } from './GameSession.ts';

test('only a cleared board offers a checkpoint for the next board', () => {
  const first = { ...levels[0], powerPaths: undefined, energy: [] };
  const session = new GameSession([first, levels[1]]);
  assert.equal(session.nextCheckpoint, null);
  session.start();
  session.advance(0);
  assert.equal(session.nextCheckpoint, null);
  session.advance(220);
  assert.equal(session.hud.mode, 'won');
  assert.equal(session.nextCheckpoint, 1);

  const restored = new GameSession([first, levels[1]]);
  for (const invalid of [-1, 0, 1.5, 2, NaN]) {
    restored.continueFrom(invalid);
    assert.equal(restored.hud.mode, 'ready');
  }
  restored.continueFrom(1);
  assert.equal(restored.hud.mode, 'playing');
  assert.equal(restored.frame.current.level, levels[1]);
  assert.equal(restored.hud.score, 0);
});

test('normal movement gets faster across the regular campaign but not across prototypes', () => {
  const stage = { ...openingStages[0], energy: [] };
  const boards = Array.from({ length: 36 }, () => stage);
  function durationAt(index: number, campaign: boolean) {
    const session = new GameSession(boards, campaign ? new Map() : undefined);
    if (index === 0) {
      session.start();
    } else {
      session.continueFrom(index);
    }

    session.advance(0);
    const head = session.frame.current.snake[0];
    let elapsed = 0;
    while (session.frame.current.snake[0] === head && elapsed <= 220) {
      session.advance(1);
      elapsed++;
    }
    return elapsed;
  }

  const intervals = boards.map((_, index) => durationAt(index, true));
  assert.equal(intervals[0], 220);
  assert.equal(intervals.at(-1), 190);
  assert.ok(intervals.every((interval, index) => index === 0 || interval <= intervals[index - 1]));
  assert.equal(durationAt(35, false), 220);
});

test('a ready session waits for start, then accepts only the first turn per tick', () => {
  const session = new GameSession();
  const initial = session.frame.current;

  session.advance(1000);
  assert.equal(session.hud.mode, 'ready');
  assert.equal(session.frame.current, initial);

  session.start();
  const start = session.frame.current;
  session.turn(-1);
  session.turn(1);
  session.advance(20);

  assert.equal(session.hud.mode, 'playing');
  assert.deepEqual(session.frame.current, step(start, -1));
});

test('pause freezes the frame and clock and clears queued input before resuming', () => {
  const session = new GameSession();
  session.start();
  session.turn(1);
  session.holdBoost(true);
  session.pause();
  const frame = session.frame;

  session.advance(1500);
  assert.deepEqual(session.frame, frame);
  assert.equal(session.hud.seconds, 0);

  session.togglePause();
  session.advance(20);
  assert.deepEqual(session.frame.current, step(frame.current));
});

test('slow and boost draw on the same charge with distinct travel times', () => {
  const session = new GameSession();
  session.start();
  session.holdSlow(true);
  session.holdBoost(true);
  session.advance(0);
  const slowHead = session.frame.current.snake[0];
  assert.equal(session.hud.boost, maxBoost - 1);

  session.advance(220);
  assert.equal(session.frame.current.snake[0], slowHead);

  session.holdSlow(false);
  session.advance(120);
  const fastHead = session.frame.current.snake[0];
  assert.notEqual(fastHead, slowHead);
  assert.equal(session.hud.boost, maxBoost - 2);

  session.advance(115);
  assert.notEqual(session.frame.current.snake[0], fastHead);
  assert.equal(session.hud.boost, maxBoost - 3);
});

test('pausing clears the held slow control', () => {
  const session = new GameSession();
  session.start();
  session.holdSlow(true);
  session.pause();
  session.togglePause();
  session.advance(0);

  assert.equal(session.hud.boost, maxBoost);
});

test('terrain speed changes travel time without using boost charge', () => {
  const base = levels[0];
  const level = {
    ...base,
    speedCells: [{ x: base.start.x, z: base.start.z - 1, side: base.start.side, speed: 'fast', steps: 1 }] as const,
  };
  const session = new GameSession([level]);
  session.start();
  session.advance(0);
  const head = session.frame.current.snake[0];

  session.advance(114);
  assert.equal(session.frame.current.snake[0], head);
  session.advance(1);
  const next = session.frame.current.snake[0];
  assert.notEqual(next, head);

  session.advance(219);
  assert.equal(session.frame.current.snake[0], next);
  session.advance(1);
  assert.notEqual(session.frame.current.snake[0], next);
  assert.equal(session.hud.boost, maxBoost);
});

test('the campaign introduces hex tiles before terrain speed changes', () => {
  assert.equal(openingStages.findIndex(level => level.grid === 'hex'), 6);
  assert.equal(openingStages.findIndex(level => level.speedCells?.length), 9);
});

const tempoClears = [
  { stage: 9, paths: 4, turns: [
    0, 0, 0,
    1, 0, 2, 0, -1, 0, 2, 0, -1, 0, 2, -1, 0, 1,
    -1, 0, 1, 0, 1, 0, 1, 0, -2, 0, 1, 0,
    1, 0, 1, 0, -2, 0, 1, 0, 2, 0, -1, -1,
    1, 0, 1, 0, 1, 0, -1, 0, 1, 0, 1, 0,
  ] },
] as const;

for (const { stage, paths, turns } of tempoClears) {
  const level = openingStages[stage];
  test(`${level.name} clears all routes at variable travel speeds`, () => {
    const session = new GameSession([level]);
    const durations = new Set<number>();
    session.start();

    for (const turn of turns) {
      assert.equal(session.hud.mode, 'playing');
      const head = session.frame.current.snake[0];
      session.turn(turn);
      let elapsed = 0;
      while (session.frame.current.snake[0] === head && elapsed <= 340) {
        session.advance(1);
        elapsed++;
      }
      assert.notEqual(session.frame.current.snake[0], head);
      durations.add(elapsed);
    }

    session.advance(340);
    assert.equal(session.hud.mode, 'won');
    assert.equal(session.hud.pathsCleared, paths);
    assert.equal(session.hud.boost, maxBoost);
    for (const duration of [115, 220, 340]) {
      assert.ok(durations.has(duration));
    }
  });
}

test('an Evolution deadline freezes on pause and resets when the stage is retried', () => {
  const level = {
    ...levels[0],
    evolution: { timeLimitMs: 2000, target: 10, energyPower: 1, pathPower: 2, pathUnlockPickups: 1 },
  };
  const session = new GameSession([level]);
  session.start();
  session.advance(1000);
  session.pause();
  session.advance(3000);

  assert.equal(session.hud.seconds, 1);
  assert.equal(session.frame.current.evolution?.timeLeftMs, 1000);

  session.togglePause();
  session.advance(1000);
  assert.equal(session.hud.mode, 'lost');
  assert.equal(session.hud.seconds, 0);

  session.start();
  assert.equal(session.hud.mode, 'playing');
  assert.equal(session.frame.current.level, level);
  assert.equal(session.hud.seconds, 2);
  assert.equal(session.frame.current.evolution?.remaining, 10);
});
