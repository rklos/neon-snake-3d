import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { twinPlatforms } from './17-twinPlatforms.ts';

const turns = [
  0, 0, 0,
  1, -1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 1, 0, 0, 1, 0, 0, 0, -1, 0, 0, -1, 0, 0, 0,
  1, 0, 1, 0, 0, 0, 1, -1, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -1, 1, 0,
] as const;

test('Twin Platforms crosses the gap twice without changing face or heading', () => {
  let game = newGame(twinPlatforms);

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const previous = game;
    game = step(elapse(game, 220), turn);

    if (index === 9 || index === 43) {
      const outbound = index === 9;
      assert.deepEqual(game.snake[0], { x: outbound ? 11 : 8, z: outbound ? 3 : 10, side: 1, dir: outbound ? 1 : 3 });
      assert.equal(game.snake[0].dir, previous.snake[0].dir);
      assert.equal(step({ ...previous, level: { ...twinPlatforms, edges: [] } }, turn).status, 'lost');
    }
  }

  assert.equal(game.status, 'won');
  assert.equal(game.pathProgress?.completed, 4);
});
