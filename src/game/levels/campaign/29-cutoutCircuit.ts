import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const cutoutCircuit: Level = {
  name: '29 Cutout Circuit',
  grid: 'square',
  tiles: area(19, 16, (x, z) => !(x >= 7 && x <= 9 && z >= 5 && z <= 11) && x + z >= 4 && x + z <= 30),
  start: { ...top(6, 10), dir: 0 },
  edges: [],
  obstacles: [top(5, 6), top(5, 9), top(6, 2), top(12, 4), top(11, 6), top(11, 8), top(14, 8), top(15, 5), top(17, 9)],
  energy: [top(6, 7)],
  powerPaths: {
    routes: [
      [
        top(6, 6), top(6, 5), top(6, 4), top(6, 3), top(7, 3), top(8, 3),
        top(9, 3), top(10, 3), top(11, 3), top(12, 3), top(13, 3), top(14, 3),
      ],
      [top(15, 3), top(16, 3), top(16, 4), top(16, 5), top(16, 6), top(16, 7), top(16, 8)],
      [
        top(16, 9), top(16, 10), top(16, 11), top(16, 12), top(15, 12),
        top(14, 12), top(13, 12), top(12, 12), top(11, 12), top(10, 12),
      ],
      [
        top(9, 12), top(8, 12), top(7, 12), top(6, 12), top(5, 12), top(4, 12),
        top(4, 11), top(4, 10), top(4, 9), top(4, 8), top(4, 7),
      ],
      [top(4, 6), top(4, 5), top(4, 4), top(5, 4), top(6, 4), top(7, 4), top(8, 4), top(9, 4), top(10, 4)],
      [
        top(10, 5), top(10, 6), top(10, 7), top(11, 7), top(12, 7), top(13, 7),
        top(14, 7), top(15, 7), top(15, 8), top(15, 9), top(15, 10), top(15, 11),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 31, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
