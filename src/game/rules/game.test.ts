import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, sameCell, tileKey, type Segment, type Side } from '../board/board.ts';
import { levels } from '../levels/levels.ts';
import { maxBoost, newGame, step, type Game } from './game.ts';

const cell = (x: number, z: number, side: Side = 1, dir = 0): Segment => ({ x, z, side, dir });
const [circuit, , honeycomb] = levels;

test('relative turns mirror on the underside and hex turns follow adjacent cells', () => {
  assert.deepEqual(advance(circuit, cell(8, 15), 1), cell(9, 15, 1, 1));
  assert.deepEqual(advance(circuit, cell(8, 15, -1), 1), cell(7, 15, -1, 3));
  assert.deepEqual(advance(honeycomb, cell(8, 15), 1), cell(9, 14, 1, 1));
});

test('outer edges and interior holes wrap around their own lip', () => {
  assert.deepEqual(advance(circuit, cell(5, 0), 0), cell(5, 0, -1, 2));
  const wrapped = advance(circuit, cell(11, 10), 0);
  assert.ok(wrapped);
  assert.deepEqual(wrapped, cell(11, 10, -1, 2));
  assert.deepEqual(advance(circuit, wrapped, 0), cell(11, 11, -1, 2));
  assert.deepEqual(advance(honeycomb, cell(11, 12), 0), cell(11, 12, -1, 3));
});

test('level content is placed on usable tiles', () => {
  for (const level of levels) {
    const game = newGame(level);
    const { cells = [], detour = [], shortcut = [] } = level.finish ?? {};
    for (const cell of [...game.snake, ...level.energy, ...level.obstacles, ...cells, ...detour, ...shortcut]) {
      assert.equal(level.tiles.has(tileKey(cell)), true, `${level.name}: ${tileKey(cell)}`);
    }
    for (const pellet of level.energy) {
      assert.equal(level.obstacles.some(block => sameCell(pellet, block)), false);
    }
  }
});

test('picking up one pellet grows the snake, preserves the others and refills boost', () => {
  const pellet = cell(11, 19);
  let game: Game = { ...newGame(), energy: [pellet, cell(1, 1)] };
  const initialEnergy = game.energy.length;
  assert.equal(game.boost, maxBoost);

  for (let i = 0; i < 4; i++) {
    game = step(game, 0, true);
  }

  assert.equal(game.snake.length, 6);
  assert.equal(game.score, 100);
  assert.equal(game.energy.length, initialEnergy - 1);
  assert.deepEqual(game.pickup, pellet);
  assert.equal(game.boost, maxBoost - 1);
});

test('boost is bounded and the final pellet clears Honeycomb', () => {
  const game = newGame();
  const exhausted = step({ ...game, boost: 0 }, 0, true);
  assert.equal(exhausted.boost, 0);
  const gameOnHoneycomb = newGame(honeycomb);
  const next = advance(honeycomb, honeycomb.start, 0);
  assert.ok(next);
  const won = step({ ...gameOnHoneycomb, energy: [next] });
  assert.equal(won.status, 'won');
  assert.equal(won.boost, maxBoost);
});

test('body and block collisions distinguish faces; a moving tail clears its tile', () => {
  const game = { ...newGame(), snake: [cell(8, 17), cell(8, 16), cell(7, 16)] };
  assert.equal(step(game).status, 'lost');
  assert.equal(step({ ...game, snake: [game.snake[0], cell(8, 16, -1), game.snake[2]] }).status, 'playing');
  assert.equal(step({ ...game, snake: [game.snake[0], game.snake[2], game.snake[1]] }).status, 'playing');
  assert.equal(step({ ...game, snake: [cell(9, 16)] }).status, 'lost');
  assert.equal(step({ ...game, snake: [cell(9, 16, -1)] }).status, 'playing');
});
