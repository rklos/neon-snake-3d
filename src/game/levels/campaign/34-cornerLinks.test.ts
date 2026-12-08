import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { cornerLinks } from './34-cornerLinks.ts';

const turns = [
  0, 0, 0,
  0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0,
  -1, 0, 0, 0, -1, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 0, 0,
  -1, 0, 0, -1, 0, 0, 0,
  -1, 0, 0, 0, 0, -1, 0, 0, 0, 1, 0, 0, 0,
] as const;

test('Corner Links changes heading twice without changing face and clears six routes', () => {
  let game = newGame(cornerLinks);
  const links: number[] = [];
  const headings: number[][] = [];

  for (const [index, turn] of turns.entries()) {
    assert.equal(game.status, 'playing');
    const from = game.snake[0];
    game = step(elapse(game, 220), turn);
    const to = game.snake[0];
    assert.equal(to.side, 1);

    if (Math.abs(to.x - from.x) + Math.abs(to.z - from.z) > 1) {
      links.push(index + 1);
      headings.push([from.dir, to.dir]);
    }
  }

  assert.deepEqual(links, [11, 32]);
  assert.deepEqual(headings, [[1, 2], [0, 3]]);
  assert.equal(game.pathProgress?.completed, 6);
  assert.equal(game.status, 'won');
});
