import type { Level } from '../../board/board.ts';
import { area, bottom, top } from '../levelGeometry.ts';

export const finalCircuit: Level = {
  name: '36 Final Circuit',
  grid: 'square',
  tiles: area(23, 16, (x, z) =>
    x + z >= 4 && x + z <= 34 &&
    !(x === 16 && z === 8) && !(x === 14 && z === 5) &&
    !(x >= 8 && x <= 10 && z >= 6 && z <= 9)
  ),
  start: { ...top(6, 10), dir: 0 },
  edges: [
    { from: { ...top(15, 8), dir: 1 }, to: { ...bottom(15, 8), dir: 3 } },
    { from: { ...bottom(15, 5), dir: 3 }, to: { ...top(15, 5), dir: 1 } },
  ],
  obstacles: [top(5, 6), top(7, 5), top(12, 6), top(19, 6), top(13, 10),
    bottom(12, 9), bottom(10, 11), bottom(16, 11), bottom(17, 7)],
  pyramids: [top(9, 4), bottom(13, 8), bottom(11, 8), bottom(11, 10), top(19, 5), top(10, 11)],
  energy: [top(6, 7)],
  bonusLetters: [
    { ...top(6, 6), letter: 'S' },
    { ...top(8, 4), letter: 'N' },
    { ...top(11, 5), letter: 'A' },
    { ...top(12, 8), letter: 'K' },
    { ...bottom(11, 12), letter: 'E' },
    { ...bottom(15, 12), letter: 'S' },
  ],
  health: { initial: 3, max: 4, maxLength: 7 },
  shield: { cells: [top(13, 8)], durationMs: 2_000 },
  powerPaths: {
    crossings: [{ ...top(15, 8), dir: 1, afterRoute: 2 }, { ...bottom(15, 5), dir: 3, afterRoute: 5 }],
    routes: [
      [top(6, 6), top(6, 5), top(6, 4), top(7, 4), top(8, 4), top(9, 4), top(10, 4), top(11, 4)],
      [top(11, 5), top(11, 6), top(11, 7), top(11, 8), top(12, 8), top(13, 8), top(14, 8), top(15, 8)],
      [
        bottom(14, 8), bottom(13, 8), bottom(12, 8), bottom(11, 8), bottom(11, 9), bottom(11, 10),
        bottom(11, 11), bottom(11, 12), bottom(12, 12), bottom(13, 12), bottom(14, 12),
      ],
      [bottom(15, 12), bottom(16, 12), bottom(17, 12), bottom(18, 12), bottom(18, 11), bottom(18, 10), bottom(18, 9), bottom(18, 8), bottom(18, 7)],
      [bottom(18, 6), bottom(18, 5), bottom(17, 5), bottom(16, 5), bottom(15, 5)],
      [top(16, 5), top(17, 5), top(18, 5), top(19, 5), top(20, 5), top(20, 6), top(20, 7), top(20, 8), top(19, 8), top(18, 8), top(17, 8)],
      [
        top(17, 9), top(16, 9), top(15, 9), top(14, 9), top(13, 9), top(12, 9), top(12, 10),
        top(12, 11), top(11, 11), top(10, 11), top(9, 11), top(8, 11), top(7, 11), top(7, 10), top(7, 9), top(7, 8),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 36, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
