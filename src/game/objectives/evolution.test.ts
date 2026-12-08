import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, tileKey, type Cell, type Level } from '../board/board.ts';
import { elapse, newGame, step } from '../rules/game.ts';
import { isPathActive } from './powerPaths.ts';

const cell = (x: number, z = 2): Cell => ({ x, z, side: 1 });

function opening(path = false): Level {
  const tiles = Array.from({ length: 15 }, (_, x) => Array.from({ length: 5 }, (_, z) => ({ x, z }))).flat();
  const level: Level = {
    name: 'Opening fixture',
    grid: 'square',
    tiles: new Map(tiles.map(tile => [tileKey(tile), tile])),
    obstacles: [],
    start: { ...cell(4), dir: 1 },
    energy: [cell(5), cell(9)],
    evolution: { timeLimitMs: 2000, target: path ? 3 : 1, energyPower: 1, pathPower: 2, pathUnlockPickups: path ? 1 : 0 },
  };

  if (path) {
    level.powerPaths = { routes: [[cell(6), cell(7), cell(8)]] };
  }

  return level;
}

test('green energy grants five points and can clear Evolution with food left', () => {
  const game = step(elapse(newGame(opening()), 1999));

  assert.equal(game.status, 'won');
  assert.equal(game.score, 5);
  assert.equal(game.snake.length, 6);
  assert.equal(game.energy.length, 1);
  assert.deepEqual(game.evolution, { remaining: 0, timeLeftMs: 1 });
  assert.equal(elapse(game, 1), game);
});

test('a timed clear adds five points per whole second left, once', () => {
  const start = newGame(opening());
  const fast = step(elapse(start, 999));
  const slow = step(elapse(start, 1001));

  assert.equal(fast.status, 'won');
  assert.equal(fast.score, 10);
  assert.equal(slow.score, 5);
  assert.equal(step(fast), fast);
});

test('time must remain at the moment of clearing Evolution', () => {
  const game = elapse(newGame(opening()), 2000);

  assert.equal(game.status, 'lost');
  assert.equal(game.evolution?.timeLeftMs, 0);
  assert.equal(game.score, 0);
  assert.equal(step(game), game);
});

test('a green pickup reveals the path, and only completing it drains its full Evolution contribution', () => {
  let game = newGame(opening(true));
  assert.equal(isPathActive(game), false);

  game = step(game);
  assert.equal(isPathActive(game), true);
  assert.equal(game.evolution?.remaining, 2);

  game = step(game);
  game = step(game);
  assert.equal(game.evolution?.remaining, 2);
  assert.equal(game.status, 'playing');

  game = step(game);
  assert.equal(game.pathProgress?.completed, 1);
  assert.equal(isPathActive(game), false);
  assert.equal(game.evolution?.remaining, 0);
  assert.equal(game.status, 'won');
  assert.equal(game.score, 60);
  assert.equal(game.pathMultiplier, 2);
});

test('the unlocked Evolution path can clear in reverse', () => {
  const game = step(newGame(opening(true)));
  const snake = Array.from({ length: game.snake.length }, (_, i) => ({ ...cell(9 + i), dir: 3 }));

  const reverse = step(step(step({ ...game, snake })));
  assert.equal(reverse.pathProgress?.completed, 1);
  assert.equal(reverse.status, 'won');
});

test('a locked path does not start an attempt even from an endpoint', () => {
  const level = opening(true);
  level.energy = [cell(9)];
  const game = step(step(newGame(level)));

  assert.equal(isPathActive(game), false);
  assert.deepEqual(game.pathProgress, { completed: 0, attempt: null });
});

test('the sharp turn rotates two hex headings and does not reverse a square snake', () => {
  const square = opening();
  const hex: Level = { ...square, grid: 'hex' };

  assert.deepEqual(advance(hex, hex.start, 1), { ...cell(5), dir: 2 });
  assert.deepEqual(advance(hex, hex.start, 2), { ...cell(4, 3), dir: 3 });
  assert.deepEqual(advance(hex, hex.start, -2), { ...cell(3), dir: 5 });
  assert.deepEqual(advance(square, square.start, 2), advance(square, square.start, 0));
});
