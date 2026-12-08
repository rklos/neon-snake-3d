import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const cornerLinks: Level = {
  name: '34 Corner Links',
  grid: 'square',
  tiles: area(20, 17, (x, z) => (x <= 8 && x + z >= 3) || (x >= 12 && z <= 9 && x + z <= 26)),
  start: { ...top(4, 9), dir: 0 },
  edges: [
    { from: { ...top(8, 3), dir: 1 }, to: { ...top(12, 2), dir: 2 } },
    { from: { ...top(14, 0), dir: 0 }, to: { ...top(8, 11), dir: 3 } },
  ],
  obstacles: [top(3, 4), top(5, 5), top(6, 8), top(2, 10), top(8, 13), top(13, 4), top(15, 6), top(18, 5)],
  energy: [top(4, 6)],
  powerPaths: {
    routes: [
      [top(4, 5), top(4, 4), top(4, 3), top(5, 3), top(6, 3), top(7, 3), top(8, 3)],
      [top(12, 2), top(12, 3), top(12, 4), top(12, 5), top(12, 6), top(12, 7), top(13, 7), top(14, 7), top(15, 7), top(16, 7), top(17, 7)],
      [top(17, 6), top(17, 5), top(17, 4), top(17, 3), top(16, 3), top(15, 3), top(14, 3)],
      [top(14, 2), top(14, 1), top(14, 0), top(8, 11), top(7, 11), top(6, 11), top(5, 11), top(4, 11), top(3, 11)],
      [top(3, 12), top(3, 13), top(3, 14), top(4, 14), top(5, 14), top(6, 14), top(7, 14)],
      [top(7, 13), top(7, 12), top(7, 11), top(7, 10), top(7, 9), top(6, 9), top(5, 9), top(4, 9), top(3, 9), top(3, 8), top(3, 7), top(3, 6), top(3, 5)],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 31, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
