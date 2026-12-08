import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Turn } from '../board/board.ts';
import { maxBoost, newGame, step } from '../rules/game.ts';
import { levels } from './levels.ts';

const causeway = levels[1];

function straight(count: number): Turn[] {
  return Array<Turn>(count).fill(0);
}

function drive(turns: Turn[]) {
  let game = newGame(causeway);
  for (const turn of turns) {
    assert.equal(game.status, 'playing');
    game = step(game, turn);
    assert.equal(game.snake[0].side, 1);
  }

  return game;
}

test('the wide detour finishes Causeway without bonus pickups or boost', () => {
  const game = drive([...straight(20), 1, ...straight(10), 1, ...straight(3)]);
  assert.equal(game.status, 'won');
  assert.equal(game.energy.length, 3);
  assert.equal(game.score, 300);
  assert.equal(game.boost, maxBoost);
});

test('the one-tile bridge saves eight moves and awards 300 extra points', () => {
  const detour: Turn[] = [...straight(20), 1, ...straight(10), 1, ...straight(3)];
  const shortcut: Turn[] = [...straight(11), 1, ...straight(10), -1, ...straight(4)];
  const game = drive(shortcut);
  assert.equal(detour.length - shortcut.length, 8);
  assert.equal(game.status, 'won');
  assert.equal(game.energy.length, 0);
  assert.equal(game.score, drive(detour).score + 300);
  assert.equal(game.boost, maxBoost);
});

test('emptying the pickups or crossing the finish on the underside cannot win Causeway', () => {
  const game = drive([...straight(11), 1, ...straight(10)]);
  assert.equal(game.energy.length, 0);
  assert.equal(game.status, 'playing');

  const underside = step({ ...game, snake: [{ x: 24, z: 13, dir: 0, side: -1 }] });
  assert.equal(underside.snake[0].z, 12);
  assert.equal(underside.status, 'playing');
});
