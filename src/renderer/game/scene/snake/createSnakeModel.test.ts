import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newGame, step } from '../../../../game/rules/game.ts';
import { openingStages } from '../../../../game/levels/openingStages.ts';
import { createSnakeModel } from './createSnakeModel.ts';
import { snakeTrail } from './snakeTrail.ts';

test('the snake renders at a wrap seam when only the head is visible', () => {
  let previous = newGame(openingStages[11]);
  for (const turn of [0, 0, 0, 1, 0, 1, 0, -2, 0, 0] as const) {
    previous = step(previous, turn);
  }

  const trail = snakeTrail(previous, step(previous), 0.5);
  assert.equal(trail.length, 0);
  const model = createSnakeModel();
  model.draw(trail, trail.at(0));
});
