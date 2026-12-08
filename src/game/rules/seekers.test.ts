import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, type Level } from '../board/board.ts';
import { breakLine } from '../levels/campaign/13-breakLine.ts';
import { newGame, step } from './game.ts';

const next = advance(breakLine, breakLine.start, 0)!;

test('red Seeker steals an optional Boost, without awarding points', () => {
  const game = step(newGame(breakLine));
  assert.equal(game.seekers[0].index, 1);
  assert.equal(game.boostPickups.length, 0);
  assert.equal(game.score, 0);
});

test('green Seeker drains Energy on the same face unless Shield is active', () => {
  const level: Level = { ...breakLine, seekers: [{ kind: 'green', route: [next] }] };
  const game = newGame(level);
  assert.equal(step(game).health, 3);
  assert.equal(step({ ...game, shieldTimeMs: 200 }).health, 4);
  const otherFace = { ...level, seekers: [{ kind: 'green', route: [{ ...next, side: -1 }] }] } as const;
  assert.equal(step(newGame(otherFace)).health, 4);
});

test('a collected Drone awards five points and intercepts a nearby Seeker before it drains Energy', () => {
  const level: Level = { ...breakLine, dronePickups: [next], seekers: [{ kind: 'green', route: [next] }] };
  const game = step(newGame(level));
  assert.equal(game.score, 5);
  assert.equal(game.health, 4);
  assert.equal(game.dronePower, 0);
  assert.deepEqual(game.seekers, []);
  assert.deepEqual(game.dronePickups, []);
});
