import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, type Level, type Turn } from '../board/board.ts';
import { elapse, newGame, qualifiesForBonus, step } from '../rules/game.ts';
import { validateGeometry } from './levelDraft.ts';
import { openingStages } from './openingStages.ts';
import { campaignBonuses } from './campaignBonuses.ts';
import { isPathActive } from '../objectives/powerPaths.ts';

function play(level: Level, turns: readonly Turn[]) {
  let game = newGame(level);
  for (const turn of turns) {
    assert.equal(game.status, 'playing');
    game = step(elapse(game, 220), turn);
  }
  return game;
}

test('every campaign board starts with Energy and limits snake growth', () => {
  for (const level of [...openingStages, ...campaignBonuses.values()]) {
    assert.ok(level.health, level.name);
    assert.equal(newGame(level).health, level.health.initial);
    assert.ok(level.health.maxLength >= 5 && Number.isFinite(level.health.maxLength), level.name);
  }
});

test('opening stages have valid geometry and legal clears within their deadlines', () => {
  for (const level of openingStages) {
    assert.deepEqual(validateGeometry(level), []);
  }

  const first = play(openingStages[0], [0, 0, 0, 0, 0, 1, 0, 0, 0]);
  assert.equal(first.status, 'won');
  assert.equal(first.score, 185);
  assert.equal(first.energy.length, 1);
  assert.equal(first.health, 7);
  assert.equal(first.snake.length, 7);

  const blueDetour = openingStages[1];
  assert.equal(blueDetour.powerPaths?.routes[0].length, 12);
  const turns = [0, 0, 0, 1, 0, 0, -1, 0, -1, 1, 0, 1, 0, 1, 0] as const;
  assert.equal(play(blueDetour, turns.slice(0, -1)).status, 'playing');

  const second = play(blueDetour, turns);
  assert.equal(second.status, 'won');
  assert.equal(second.pathProgress?.completed, 1);
});

test('Double Back requires both ordered routes on the top face', () => {
  const turns = [0, 0, 0, 1, 0, 0, -1, 0, -1, 1, -1, 0, -1, 0, 1, -1, 0] as const;
  const halfway = play(openingStages[2], turns.slice(0, 10));
  assert.equal(halfway.status, 'playing');
  assert.equal(halfway.pathProgress?.completed, 1);

  const complete = play(openingStages[2], turns);
  assert.equal(complete.status, 'won');
  assert.equal(complete.pathProgress?.completed, 2);
  assert.equal(complete.snake[0].side, 1);
});

test('Underpass requires the directional crossing and a second route on the underside', () => {
  const turns = [0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 0, 0, 0, -1, 0, -1, 0, 1] as const;
  const lip = play(openingStages[3], turns.slice(0, 9));
  assert.equal(lip.pathProgress?.completed, 1);
  assert.equal(lip.snake[0].side, 1);
  assert.equal(play(openingStages[3], turns.slice(0, 10)).snake[0].side, -1);

  const complete = play(openingStages[3], turns);
  assert.equal(complete.status, 'won');
  assert.equal(complete.pathProgress?.completed, 2);
  assert.equal(complete.snake[0].side, -1);
});

test('Switchback requires three routes and crosses back to the top', () => {
  const turns = [0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 0, 0, 0, -1, 0, -1, 0, 1, 0, 0, -1, -1, 1, -1, 0, -1, 1] as const;
  const underside = play(openingStages[4], turns.slice(0, 18));
  assert.equal(underside.status, 'playing');
  assert.equal(underside.pathProgress?.completed, 2);
  assert.equal(underside.snake[0].side, -1);
  assert.equal(play(openingStages[4], turns.slice(0, 19)).snake[0].side, 1);

  const complete = play(openingStages[4], turns);
  assert.equal(complete.status, 'won');
  assert.equal(complete.pathProgress?.completed, 3);
  assert.equal(complete.snake[0].side, 1);
});

test('Hex Weave clears all three routes without sharp turns', () => {
  const turns = [
    0, 0, 0,
    1, 0, 1, 0, 1, 0, 1, 0, -1, 0, -1, 0,
    1, 0, 1, 0, 1, 0, -1, 0, 1, 0, 1, 0,
    -1, 0, 1, 0, 1, 0, -1, 0, 1, 0, 1, -1,
  ] as const;
  const level = openingStages[6];
  assert.equal(level.grid, 'hex');
  const halfway = play(level, turns.slice(0, 27));
  assert.equal(halfway.status, 'playing');
  assert.equal(halfway.pathProgress?.completed, 2);

  const complete = play(level, turns);
  assert.equal(complete.status, 'won');
  assert.equal(complete.pathProgress?.completed, 3);
});

test('Razor Turns can clear all three routes from either end', () => {
  const level = openingStages[7];
  const forward = [
    0, 0, 0,
    1, 0, 2, 0, -1, 0, 2, 0, -1, 0, 1, 0, 1, 0,
    -1, 0, 1, 0, 1, 0, 1, 0, -2, 0, 1, 0,
    1, 0, 1, 0, -2, 0, 1, 0, 2, 0, -1, -2,
  ] as const;
  const reverse = [
    0, 0, 0,
    -2, 0, -1, 0, 0, 0, -1, 0, -1, 0, -1, 0, 1, 0, -2, 0, 1, 0, -2,
    0, 0, 0, 1, 0, 0, 0, -2, 0, -1, 0, 2, 0, -1, 0, -1, 0, -1,
    0, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, -2, 2, 1, 0, -2, 0, -1, 0, 2, 0, -1,
  ] as const;

  for (const turns of [forward, reverse]) {
    const result = play(level, turns);
    assert.equal(result.status, 'won');
    assert.equal(result.pathProgress?.completed, 3);
  }

  const corner = play(level, forward.slice(0, 5));
  assert.equal(corner.pathProgress?.attempt?.visited, 2);
  const ordinaryTurn = step(corner, 1);
  assert.equal(ordinaryTurn.status, 'lost');
  assert.equal(ordinaryTurn.pathProgress?.attempt?.visited, 2);
  assert.equal(step(corner, 2).pathProgress?.attempt?.visited, 3);
});

test('Hex Hollow needs two routes on each face and crosses through the diagonal opening', () => {
  const turns = [
    0, 0, 0,
    1, 0, 1, 0, 1, 0, 1, 0, -1, 0, -1, 0,
    1, 0, 1, 0, 1, 0, -1, 0, 1, 0, 1, 0,
    1,
    1, 0, 1, 0, 1, 0, 1, 0, 1, 0, -1, 0, -1, 0,
    -1, 0, -1, 0, 1, 0, -1, 0, -1, 0, -1, 0, 1, 0,
  ] as const;
  const level = openingStages[8];
  const lip = play(level, turns.slice(0, 27));
  assert.equal(lip.status, 'playing');
  assert.equal(lip.pathProgress?.completed, 2);
  assert.deepEqual(lip.snake[0], { x: 2, z: 13, side: 1, dir: 0 });

  const crossed = step(lip, 1);
  assert.deepEqual(crossed.snake[0], { x: 2, z: 13, side: -1, dir: 4 });
  assert.equal(crossed.pathProgress?.completed, 2);

  const complete = play(level, turns);
  assert.equal(complete.status, 'won');
  assert.equal(complete.pathProgress?.completed, 4);
  assert.equal(complete.snake[0].side, -1);
});

test('Split Hex crosses twice before its final top route', () => {
  const turns = [
    0, 0, 0,
    -1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, -1,
    0, 0, -1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0,
    -1,
    0, 0, 1, 0, 1, 0, 1, 0, 1, 0, -1, 0,
    0,
    -2, 0, 1, 0, 1, 0, -1, 0, 1, 0, 1, 0, 1, 0,
  ] as const;
  const level = openingStages[10];
  const firstLip = play(level, turns.slice(0, 30));
  assert.equal(firstLip.pathProgress?.completed, 2);
  assert.deepEqual(step(firstLip, -1).snake[0], { x: 4, z: 11, side: -1, dir: 2 });

  const returnLip = play(level, turns.slice(0, 43));
  assert.equal(returnLip.pathProgress?.completed, 3);
  assert.equal(returnLip.status, 'playing');
  assert.deepEqual(step(returnLip).snake[0], { x: 2, z: 9, side: 1, dir: 2 });

  const complete = play(level, turns);
  assert.equal(complete.status, 'won');
  assert.equal(complete.pathProgress?.completed, 4);
  assert.equal(complete.snake[0].side, 1);
});

test('Far Edge requires a wrap that preserves the face and heading', () => {
  const turns = [
    0, 0, 0,
    1, 0, 1, 0, -2, 0, 0, 0, 0, 0, 1, 0, 1, 0, -1, 0, -1, 0, -1, 0, 1, 0,
    1, 0, 2, 0, -1, 0, -1, 0, -1, 0, -1, 0, 1, 0,
    -2, 1, -1, 0, -1, 0, 1, 0, 1, 0, -1, 0, 1, 0, 1, 0,
  ] as const;
  const level = openingStages[11];
  const lip = play(level, turns.slice(0, 10));
  assert.deepEqual(lip.snake[0], { x: 10, z: 0, side: 1, dir: 0 });
  assert.equal(lip.pathProgress?.attempt?.visited, 7);

  const wrapped = step(lip);
  assert.deepEqual(wrapped.snake[0], { x: 4, z: 16, side: 1, dir: 0 });
  assert.equal(wrapped.pathProgress?.attempt?.visited, 8);
  assert.equal(step({ ...lip, level: { ...level, edges: [] } }).status, 'lost');
  assert.deepEqual(advance(level, { ...wrapped.snake[0], dir: 3 }, 0), { x: 10, z: 0, side: 1, dir: 3 });

  const complete = play(level, turns);
  assert.equal(complete.status, 'won');
  assert.equal(complete.pathProgress?.completed, 3);
  assert.equal(qualifiesForBonus(complete), true);
});

test('Break Line can clear after breaking every pyramid and restores them on retry', () => {
  const turns = [
    0, 0, 0,
    -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0,
    0, 0, 0, 1, 0, 0, -1, 0, -1, 0, 0, 0, 1, 0,
    1, 0, 0, -1, 0, 1, 0, 0, 0, 1, 0, 0, 0,
    0, 0, 0, 0, 1, 0, 1, 0, 0, -1, 0, -1, 0,
  ] as const;
  const level = openingStages[12];
  const impact = play(level, turns.slice(0, 8));
  assert.equal(impact.health, 4);
  assert.equal(impact.pyramids.length, 3);

  const refill = play(level, [...turns.slice(0, 20), 0]);
  assert.equal(refill.health, 5);
  assert.equal(refill.energyMax.length, 0);
  assert.equal(refill.pathProgress?.completed, 1);

  const complete = play(level, turns);
  assert.equal(complete.status, 'won');
  assert.equal(complete.pathProgress?.completed, 4);
  assert.equal(complete.pyramids.length, 0);
  assert.equal(complete.health, 1);

  const retry = newGame(level);
  assert.equal(retry.pyramids.length, 4);
  assert.equal(retry.health, 4);
});

test('first board wraps on its top face while second starts with a locked route', () => {
  assert.deepEqual(advance(openingStages[0], { x: 6, z: 0, side: 1, dir: 0 }, 0), {
    x: 6, z: 13, side: 1, dir: 0,
  });

  const second = openingStages[1];
  assert.equal(isPathActive(play(second, [0, 0])), false);
  assert.equal(isPathActive(play(second, [0, 0, 0])), true);
  assert.equal(elapse(newGame(second), 30_000).status, 'lost');
});
