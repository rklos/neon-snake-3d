import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elapse, newGame, step } from '../../rules/game.ts';
import { reserveCircuit } from './33-reserveCircuit.ts';

const opening = [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0] as const;
const second = [0, 0, 0, -1, 0, 0] as const;
const finish = [
  0, 0, 1, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 1, 0, 0, 0,
  -1, 0, 0, 1, 0, 0, 0, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 1, 0,
] as const;
const direct = [1, 0] as const;
const detour = [0, 1, 1, -1] as const;

function run(refill: 'early' | 'late' | 'none') {
  let game = newGame(reserveCircuit);

  for (const turn of [...opening, ...(refill === 'early' ? detour : direct), ...second,
    ...(refill === 'late' ? detour : direct), ...finish]) {
    if (game.status !== 'playing') {
      break;
    }

    game = step(elapse(game, 220), turn);
  }

  return game;
}

test('Reserve Circuit clears six routes with either refill, but the direct run runs out of Energy', () => {
  for (const refill of ['early', 'late'] as const) {
    const game = run(refill);
    assert.equal(game.status, 'won');
    assert.equal(game.pathProgress?.completed, 6);
    assert.equal(game.health, refill === 'early' ? 2 : 3);
  }

  const directRun = run('none');
  assert.equal(directRun.status, 'lost');
  assert.equal(directRun.pathProgress?.completed, 2);
  assert.equal(directRun.health, 0);
});
