import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, tileKey, type Level, type Segment } from './board.ts';
import { newGame, step } from '../rules/game.ts';

const east: Segment = { x: 5, z: 0, side: 1, dir: 1 };
const west: Segment = { ...east, x: 0 };
const underside: Segment = { ...east, side: -1, dir: 3 };
const tiles = Array.from({ length: 6 }, (_, x) => ({ x, z: 0 }));
const level: Level = {
  name: 'Edge fixture',
  grid: 'square',
  tiles: new Map(tiles.map(tile => [tileKey(tile), tile])),
  obstacles: [],
  energy: [{ ...east, side: -1 }],
  start: east,
  edges: [],
};

test('an opposite-edge wrap keeps the face and direction', () => {
  const board = { ...level, edges: [{ from: east, to: west }] };
  const game = step(newGame(board));

  assert.deepEqual(game.snake[0], west);
  assert.equal(game.status, 'playing');
});

test('a configured lip crossing can change face without changing tile', () => {
  const board = { ...level, edges: [{ from: east, to: underside }] };

  assert.deepEqual(advance(board, east, 0), underside);
  assert.equal(advance(board, { ...east, side: -1 }, 0), null);
  assert.equal(advance(board, east, -1), null);
});

test('an unmarked boundary stops movement without an implicit flip', () => {
  const game = newGame(level);
  const stopped = step(game);

  assert.equal(stopped.status, 'lost');
  assert.deepEqual(stopped.snake, game.snake);
});

test('a wrap into the body checks collision at the destination', () => {
  const board = { ...level, start: { ...east, x: 4 }, edges: [{ from: east, to: west }] };
  const game = newGame(board);
  const wrapped = step({ ...game, snake: [east, west, ...game.snake] });

  assert.equal(wrapped.status, 'lost');
});
