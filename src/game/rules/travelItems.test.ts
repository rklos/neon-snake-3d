import assert from 'node:assert/strict';
import { test } from 'node:test';
import { doubleBack } from '../levels/campaign/03-doubleBack.ts';
import { underpass } from '../levels/campaign/04-underpass.ts';
import { newGame, step } from './game.ts';
import { useTravelItem } from './travelItems.ts';

test('Hyperspace stores 100 points and moves the full snake to a clear destination', () => {
  const game = step(newGame(doubleBack), -1);
  assert.equal(game.score, 100);
  assert.equal(game.storedTravel[0]?.kind, 'hyperspace');
  const moved = useTravelItem(game);
  assert.deepEqual(moved.snake, newGame(doubleBack).snake);
  assert.equal(moved.score, game.score);
  assert.deepEqual(moved.storedTravel, []);
  assert.equal(moved.evolution, game.evolution);
});

test('Tunnel crosses both ways, collects only on the current face and refuses blocked landings', () => {
  const game = step(step(newGame(underpass)), 1);
  assert.equal(game.travelPickups.length, 1);
  const blocked = { ...game, level: { ...game.level, obstacles: [{ ...game.snake[1], side: -1 as const }] } };
  assert.equal(useTravelItem(blocked), blocked);
  const underside = useTravelItem(game);
  assert.ok(underside.snake.every(segment => segment.side === -1));
  assert.equal(underside.travelPickups.length, 1);
  const roundTrip = useTravelItem({ ...underside, storedTravel: game.storedTravel });
  assert.deepEqual(roundTrip.snake, game.snake);
});
