import type { Level } from '../../board/board.ts';
import { area, bottom, top } from '../levelGeometry.ts';

export const seamDive: Level = {
  name: '22 Seam Dive',
  grid: 'square',
  tiles: area(19, 16, (x, z) => x + z >= 3 && x + z <= 30 && (x !== 11 || z !== 3)),
  start: { ...top(6, 10), dir: 0 },
  edges: [
    { from: { ...top(18, 7), dir: 1 }, to: { ...top(0, 7), dir: 1 } },
    { from: { ...top(0, 7), dir: 3 }, to: { ...top(18, 7), dir: 3 } },
    { from: { ...top(10, 3), dir: 1 }, to: { ...bottom(10, 3), dir: 3 } },
  ],
  obstacles: [top(7, 8), top(2, 6), top(4, 5), top(8, 4), top(12, 6), bottom(6, 5), bottom(4, 8), bottom(8, 11), bottom(14, 8)],
  energy: [top(6, 7)],
  powerPaths: {
    crossings: [{ ...top(10, 3), dir: 1, afterRoute: 2 }],
    routes: [
      [
        top(7, 7), top(8, 7), top(9, 7), top(10, 7), top(11, 7), top(12, 7), top(13, 7), top(14, 7),
        top(15, 7), top(16, 7), top(17, 7), top(18, 7), top(0, 7), top(1, 7), top(2, 7), top(3, 7),
      ],
      [top(3, 6), top(3, 5), top(3, 4), top(3, 3), top(4, 3), top(5, 3), top(6, 3), top(7, 3), top(8, 3), top(9, 3), top(10, 3)],
      [
        bottom(9, 3), bottom(8, 3), bottom(7, 3), bottom(6, 3), bottom(5, 3), bottom(5, 4),
        bottom(5, 5), bottom(5, 6), bottom(5, 7), bottom(5, 8), bottom(5, 9), bottom(5, 10), bottom(5, 11),
        bottom(5, 12), bottom(6, 12), bottom(7, 12), bottom(8, 12), bottom(9, 12), bottom(10, 12),
        bottom(11, 12), bottom(12, 12), bottom(13, 12), bottom(14, 12), bottom(15, 12),
      ],
      [
        bottom(15, 11), bottom(15, 10), bottom(15, 9), bottom(15, 8), bottom(15, 7), bottom(15, 6),
        bottom(14, 6), bottom(13, 6), bottom(12, 6), bottom(11, 6), bottom(10, 6), bottom(9, 6),
        bottom(9, 7), bottom(9, 8), bottom(9, 9), bottom(9, 10), bottom(9, 11),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
