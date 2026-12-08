import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activateShield, elapse, newGame, step } from '../../rules/game.ts';
import { underShield } from './15-underShield.ts';

const turns = [
  0, 0, 0,
  1, 0, 0, 0, -1, 0, 1,
  0,
  0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0,
  0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0,
  0,
  -1, 0, -1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, 0,
] as const;

function play(count: number, activateAfter?: number) {
  let game = newGame(underShield);

  for (const [index, turn] of turns.slice(0, count).entries()) {
    game = step(elapse(game, 220), turn);
    if (index + 1 === activateAfter) {
      game = activateShield(game);
    }
  }

  return game;
}

test('Under Shield protects all underside impacts when activated at the first crossing', () => {
  const lip = play(10);
  assert.equal(lip.shieldCharges, 1);
  assert.equal(lip.health, 2);
  assert.equal(play(15).status, 'lost');
  assert.equal(play(24, 5).health, 1);

  const underside = play(24, 10);
  assert.equal(underside.snake[0].side, -1);
  assert.equal(underside.health, 2);
  assert.equal(underside.pyramids.length, 0);
  assert.equal(play(39, 10).snake[0].side, 1);

  const cleared = play(turns.length, 10);
  assert.equal(cleared.status, 'won');
  assert.equal(cleared.pathProgress?.completed, 5);
  assert.equal(cleared.health, 2);
});
