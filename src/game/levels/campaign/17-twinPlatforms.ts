import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const twinPlatforms: Level = {
  name: '17 Twin Platforms',
  grid: 'square',
  tiles: area(22, 14, (x, z) => (x <= 8 && (x >= 2 || z >= 4)) || (x >= 11 && (x <= 19 || z <= 9))),
  start: { ...top(4, 8), dir: 0 },
  edges: [
    { from: { ...top(8, 3), dir: 1 }, to: { ...top(11, 3), dir: 1 } },
    { from: { ...top(11, 10), dir: 3 }, to: { ...top(8, 10), dir: 3 } },
  ],
  obstacles: [top(3, 5), top(6, 4), top(7, 7), top(6, 9), top(3, 11), top(12, 4), top(16, 5), top(18, 8), top(14, 11)],
  energy: [top(4, 5), top(17, 7), top(2, 8)],
  powerPaths: {
    routes: [
      [
        top(5, 5), top(5, 4), top(5, 3), top(6, 3), top(7, 3), top(8, 3),
        top(11, 3), top(12, 3), top(13, 3), top(14, 3), top(15, 3), top(16, 3),
      ],
      [
        top(17, 3), top(18, 3), top(19, 3), top(19, 4), top(19, 5), top(19, 6),
        top(18, 6), top(17, 6), top(16, 6), top(15, 6), top(15, 7), top(15, 8),
        top(15, 9), top(16, 9), top(17, 9), top(18, 9), top(19, 9),
      ],
      [
        top(19, 10), top(19, 11), top(18, 11), top(17, 11), top(16, 11),
        top(15, 11), top(15, 10), top(14, 10), top(13, 10), top(12, 10),
        top(11, 10), top(8, 10), top(7, 10), top(6, 10), top(5, 10),
      ],
      [
        top(5, 11), top(5, 12), top(4, 12), top(3, 12), top(2, 12), top(2, 11),
        top(2, 10), top(2, 9), top(2, 8), top(2, 7), top(3, 7), top(4, 7),
        top(5, 7), top(6, 7), top(6, 6), top(7, 6), top(8, 6),
      ],
    ],
  },
  evolution: { timeLimitMs: 28_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
