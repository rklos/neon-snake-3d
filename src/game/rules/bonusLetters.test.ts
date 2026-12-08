import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { BonusLetter, Level } from '../board/board.ts';
import { area, bottom, top } from '../levels/levelGeometry.ts';
import { elapse, newGame, qualifiesForBonus, step } from './game.ts';

const word = ['S', 'N', 'A', 'K', 'E', 'S'] as const;
const letters: BonusLetter[] = word.map((letter, index) => ({ ...top(index + 5, 0), letter }));
const level: Level = {
  name: 'Bonus fixture',
  grid: 'square',
  tiles: area(13, 2),
  start: { ...top(4, 0), dir: 1 },
  edges: [],
  obstacles: [],
  energy: [top(11, 0)],
  bonusLetters: letters,
  evolution: { timeLimitMs: 2000, target: 1, energyPower: 1, pathPower: 0, pathUnlockPickups: 0 },
};

function advanceMoves(initial: ReturnType<typeof newGame>, count: number) {
  let game = initial;
  for (let index = 0; index < count; index++) {
    game = step(elapse(game, 220));
  }

  return game;
}

test('all six letter pickups qualify only after a timed clear', () => {
  const collected = advanceMoves(newGame(level), 6);
  assert.equal(collected.bonusLetters.length, 0);
  assert.equal(collected.snake.length, 5);
  assert.equal(collected.score, 0);
  assert.equal(qualifiesForBonus(collected), false);
  assert.equal(qualifiesForBonus(elapse(collected, 680)), false);
  assert.equal(qualifiesForBonus(advanceMoves(collected, 1)), true);
  assert.equal(newGame(level).bonusLetters.length, 6);
});

test('a letter on the other face is not collected and does not prevent the regular clear', () => {
  const wrongFace = { ...bottom(10, 0), letter: 'S' } as const;
  const game = advanceMoves(newGame({ ...level, bonusLetters: [...letters.slice(0, -1), wrongFace] }), 7);

  assert.equal(game.status, 'won');
  assert.deepEqual(game.bonusLetters, [wrongFace]);
  assert.equal(qualifiesForBonus(game), false);
});
