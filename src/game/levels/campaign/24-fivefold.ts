import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const fivefold: Level = {
  name: '24 Fivefold',
  grid: 'square',
  tiles: area(19, 16, (x, z) => x + z >= 4 && x + z <= 31 && (x !== 12 || z < 5 || z > 6)),
  start: { ...top(6, 10), dir: 0 },
  edges: [],
  obstacles: [top(7, 8), top(5, 5), top(8, 5), top(9, 4), top(11, 5), top(12, 8), top(11, 10), top(14, 11), top(15, 5)],
  energy: [top(6, 7)],
  bonusLetters: [
    { ...top(7, 7), letter: 'S' },
    { ...top(11, 7), letter: 'N' },
    { ...top(14, 6), letter: 'A' },
    { ...top(13, 3), letter: 'K' },
    { ...top(9, 3), letter: 'E' },
    { ...top(5, 3), letter: 'S' },
  ],
  powerPaths: {
    routes: [
      [
        top(7, 7), top(8, 7), top(9, 7), top(10, 7), top(11, 7), top(12, 7), top(13, 7), top(14, 7),
        top(14, 6), top(14, 5), top(14, 4), top(14, 3),
      ],
      [
        top(13, 3), top(12, 3), top(11, 3), top(10, 3), top(9, 3), top(8, 3), top(7, 3), top(6, 3),
        top(5, 3), top(4, 3), top(3, 3), top(3, 4), top(3, 5), top(3, 6), top(3, 7), top(3, 8),
      ],
      [
        top(3, 9), top(3, 10), top(3, 11), top(3, 12), top(4, 12), top(5, 12), top(6, 12), top(7, 12),
        top(8, 12), top(9, 12), top(10, 12), top(11, 12), top(12, 12), top(13, 12),
      ],
      [
        top(13, 11), top(13, 10), top(13, 9), top(12, 9), top(11, 9), top(10, 9), top(9, 9),
        top(8, 9), top(7, 9), top(6, 9), top(6, 8), top(6, 7), top(6, 6),
      ],
      [
        top(7, 6), top(8, 6), top(9, 6), top(10, 6), top(10, 5), top(10, 4), top(10, 3),
        top(11, 3), top(12, 3), top(13, 3), top(14, 3), top(15, 3), top(16, 3),
        top(16, 4), top(16, 5), top(16, 6), top(16, 7), top(16, 8), top(16, 9), top(16, 10), top(16, 11),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 26, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
