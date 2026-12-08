import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Turn } from '../../board/board.ts';
import { elapse, newGame, qualifiesForBonus, step } from '../../rules/game.ts';
import { pulseCircuit } from './06-pulseCircuit.ts';

const direct = [0, 0, 0, 0, 0] as const;
const detour = [0, 0, -1, 0, 1, 0, 0, 0, 1, 1, 0, 0, -1, -1, 0] as const;
const finish = [
  1, 0, 1, 0, -1, 0,
  1, 0, 0, 0, 1, 0, 1, 0, -1, 0, 0,
  1, 0, -1, 0, -1, 0, 0, 0, 0, -1, 0, 0, 0,
] as const;

function run(opening: readonly Turn[]) {
  let game = newGame(pulseCircuit);
  for (const turn of [...opening, ...finish]) {
    assert.equal(game.status, 'playing');
    game = step(elapse(game, 220), turn);
  }
  return game;
}

test('Pulse Circuit clears with or without the optional SNAKES detour', () => {
  const regular = run(direct);
  const qualified = run(detour);
  assert.equal(regular.status, 'won');
  assert.equal(regular.bonusLetters.length, 6);
  assert.equal(qualifiesForBonus(regular), false);
  assert.equal(qualified.status, 'won');
  assert.equal(qualifiesForBonus(qualified), true);
  const timePoints = (game: ReturnType<typeof run>) => 5 * Math.floor(game.evolution!.timeLeftMs / 1000);
  assert.ok(regular.score > qualified.score);
  assert.equal(qualified.score - timePoints(qualified), regular.score - timePoints(regular));
});
