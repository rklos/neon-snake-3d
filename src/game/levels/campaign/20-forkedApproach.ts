import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const forkedApproach: Level = {
  name: '20 Forked Approach',
  grid: 'square',
  tiles: area(19, 17, (x, z) => x + z >= 3 && x + z <= 31 && (x !== 8 || z < 5 || z > 6)),
  start: { ...top(6, 10), dir: 0 },
  edges: [],
  obstacles: [top(7, 8), top(10, 8), top(11, 5), top(14, 5), top(15, 8), top(7, 10), top(10, 13), top(13, 13), top(4, 13)],
  energy: [top(6, 7)],
  powerPaths: {
    routes: [
      [
        top(7, 7), top(8, 7), top(9, 7), top(10, 7), top(10, 6), top(10, 5),
        top(10, 4), top(10, 3), top(11, 3), top(12, 3), top(13, 3),
      ],
      [
        top(14, 3), top(15, 3), top(16, 3), top(16, 4), top(16, 5), top(16, 6),
        top(16, 7), top(16, 8), top(16, 9), top(16, 10), top(15, 10), top(14, 10), top(13, 10),
      ],
      [
        top(12, 4), top(11, 4), top(10, 4), top(9, 4), top(8, 4), top(7, 4),
        top(6, 4), top(5, 4), top(4, 4), top(4, 5), top(4, 6), top(4, 7),
        top(4, 8), top(4, 9), top(4, 10), top(4, 11), top(4, 12),
        top(5, 12), top(6, 12), top(7, 12), top(8, 12), top(9, 12),
      ],
      [
        top(10, 12), top(11, 12), top(12, 12), top(13, 12), top(14, 12), top(15, 12),
        top(15, 13), top(15, 14), top(14, 14), top(13, 14), top(12, 14), top(11, 14),
        top(10, 14), top(9, 14), top(8, 14), top(7, 14), top(6, 14), top(5, 14),
        top(4, 14), top(3, 14), top(3, 13), top(3, 12), top(3, 11), top(3, 10),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
