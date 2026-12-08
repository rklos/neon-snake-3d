import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, sameCell, tileKey, type Turn } from '../board/board.ts';
import { newGame, step, type Game } from '../rules/game.ts';
import { pathBonus } from './powerPaths.ts';

const initial = newGame();
const paths = initial.level.powerPaths!;
const topTurns: Turn[] = [0, 0, 0, 0, 0, 0, 1];
const crossingTurns: Turn[] = [-1, 0, 0, 0, 0, 0, 0, 0];

function play(game: Game, turns: Turn[]) {
  return turns.reduce((current, turn) => step(current, turn), game);
}

test('Circuit paths consist of unobstructed consecutive cells with no overlapping pickups', () => {
  for (const route of paths.routes) {
    for (const [index, cell] of route.entries()) {
      assert.ok(initial.level.tiles.has(tileKey(cell)));
      assert.ok(![...initial.energy, ...initial.level.obstacles].some(item => sameCell(item, cell)));

      if (index > 0) {
        const previous = route[index - 1];
        const adjacent = [0, 1, 2, 3].some(dir => {
          const next = advance(initial.level, { ...previous, dir }, 0);
          return next !== null && sameCell(next, cell);
        });
        assert.ok(adjacent);
      }
    }
  }
});

test('both Circuit routes can be completed in order with pickups still present', () => {
  const firstClear = play(initial, topTurns);
  assert.deepEqual(firstClear.pathProgress, { completed: 1, attempt: null });
  assert.equal(firstClear.score, pathBonus);
  assert.equal(firstClear.status, 'playing');

  const underside = play(firstClear, crossingTurns);
  assert.equal(underside.snake[0].side, -1);
  const won = play(underside, [0, 0, 0, 0, -1]);
  assert.equal(won.status, 'won');
  assert.equal(won.pathProgress?.completed, 2);
  assert.equal(won.score, pathBonus * 2);
  assert.equal(won.energy.length, initial.energy.length);
});

test('Circuit accepts reverse entry and a wrong turn only clears the current attempt', () => {
  const attempt = play(initial, topTurns.slice(0, -1));
  assert.equal(attempt.pathProgress?.attempt?.visited, 5);
  const missed = step(attempt);
  assert.deepEqual(missed.pathProgress, initial.pathProgress);
  assert.equal(missed.score, attempt.score);

  const retried = play(missed, [1, 0, 0, 0, 1, 1, 0, 0, 0, -1, 0, 0, 0]);
  assert.equal(retried.pathProgress?.completed, 1);
  assert.equal(retried.score, pathBonus);

  const underside = play(play(initial, topTurns), crossingTurns);
  const reverse = play(underside, [-1, 1, 0, 0, 0, 1, 1, 0, 0]);
  assert.equal(reverse.status, 'won');
});

test('middle entries and endpoints on the wrong face or inactive route do not start an attempt', () => {
  const heads = [
    { x: 11, z: 21, side: 1, dir: 0 },
    { x: 11, z: 22, side: -1, dir: 0 },
    { x: 12, z: 10, side: -1, dir: 2 },
  ] as const;

  for (const head of heads) {
    assert.deepEqual(step({ ...initial, snake: [head] }).pathProgress, initial.pathProgress);
  }
});

test('pickups cannot win Circuit and a route cannot award its bonus twice', () => {
  const lastPickup = step({ ...initial, energy: [{ x: 11, z: 22, side: 1 }] });
  assert.equal(lastPickup.energy.length, 0);
  assert.equal(lastPickup.status, 'playing');

  const firstClear = play(initial, topTurns);
  const reverseTop = play({ ...firstClear, snake: initial.snake }, [0, 1, -1, 0, 0, 0, 0, -1, -1, 0, 0, 0]);
  assert.deepEqual(reverseTop.pathProgress, firstClear.pathProgress);
  assert.equal(reverseTop.score, firstClear.score);
});
