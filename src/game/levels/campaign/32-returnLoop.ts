import type { Level } from '../../board/board.ts';
import { area, bottom, top } from '../levelGeometry.ts';

export const returnLoop: Level = {
  name: '32 Return Loop',
  grid: 'square',
  tiles: area(20, 16, (x, z) =>
    x + z >= 4 && x + z <= 31 &&
    !(x === 15 && z >= 7 && z <= 9) &&
    !(x === 12 && z >= 5 && z <= 7) &&
    !(x >= 7 && x <= 9 && z >= 6 && z <= 9)
  ),
  start: { ...top(5, 10), dir: 0 },
  edges: [
    { from: { ...top(14, 8), dir: 1 }, to: { ...bottom(14, 8), dir: 3 } },
    { from: { ...bottom(13, 5), dir: 3 }, to: { ...top(13, 5), dir: 1 } },
  ],
  obstacles: [top(4, 5), top(6, 5), top(9, 3), top(11, 6), top(16, 4), top(4, 9),
    bottom(12, 9), bottom(10, 11), bottom(15, 11), bottom(17, 7), bottom(14, 6)],
  energy: [top(5, 7)],
  powerPaths: {
    crossings: [{ ...top(14, 8), dir: 1, afterRoute: 2 }, { ...bottom(13, 5), dir: 3, afterRoute: 4 }],
    routes: [
      [top(5, 6), top(5, 5), top(5, 4), top(6, 4), top(7, 4), top(8, 4), top(9, 4), top(10, 4)],
      [top(10, 5), top(10, 6), top(10, 7), top(10, 8), top(11, 8), top(12, 8), top(13, 8), top(14, 8)],
      [
        bottom(13, 8), bottom(12, 8), bottom(11, 8), bottom(11, 9), bottom(11, 10), bottom(11, 11),
        bottom(11, 12), bottom(12, 12), bottom(13, 12), bottom(14, 12), bottom(15, 12), bottom(16, 12),
      ],
      [
        bottom(16, 11), bottom(16, 10), bottom(16, 9), bottom(16, 8), bottom(16, 7), bottom(16, 6),
        bottom(16, 5), bottom(15, 5), bottom(14, 5), bottom(13, 5),
      ],
      [
        top(14, 5), top(15, 5), top(16, 5), top(17, 5), top(17, 4), top(17, 3), top(17, 2),
        top(16, 2), top(15, 2), top(14, 2), top(13, 2), top(12, 2), top(11, 2), top(10, 2),
      ],
      [
        top(9, 2), top(8, 2), top(7, 2), top(6, 2), top(5, 2), top(4, 2), top(3, 2),
        top(3, 3), top(3, 4), top(3, 5), top(3, 6), top(3, 7), top(3, 8), top(3, 9), top(3, 10),
        top(4, 10), top(5, 10), top(6, 10), top(7, 10), top(8, 10),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 31, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
