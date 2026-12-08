import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const reserveFork: Level = {
  name: '23 Reserve Fork',
  grid: 'square',
  tiles: area(17, 15, (x, z) => x + z >= 3 && x + z <= 28),
  start: { ...top(6, 10), dir: 0 },
  edges: [],
  obstacles: [top(7, 8), top(8, 4), top(10, 2), top(12, 6), top(11, 10), top(7, 11), top(14, 11)],
  pyramids: [top(11, 7), top(14, 5), top(10, 6), top(7, 9), top(3, 11), top(5, 12), top(15, 11)],
  energy: [top(6, 7)],
  energyMax: [top(9, 3), top(10, 10)],
  health: { initial: 4, max: 6, maxLength: 7 },
  powerPaths: {
    routes: [
      [
        top(7, 7), top(8, 7), top(9, 7), top(10, 7), top(11, 7), top(12, 7), top(13, 7), top(14, 7),
        top(14, 6), top(14, 5), top(14, 4), top(14, 3), top(13, 3), top(12, 3), top(11, 3), top(10, 3),
      ],
      [top(10, 4), top(10, 5), top(10, 6), top(10, 7), top(10, 8), top(10, 9)],
      [top(9, 9), top(8, 9), top(7, 9), top(6, 9), top(5, 9), top(4, 9), top(3, 9), top(3, 10), top(3, 11), top(3, 12)],
      [
        top(4, 12), top(5, 12), top(6, 12), top(7, 12), top(8, 12), top(9, 12), top(10, 12), top(11, 12),
        top(12, 12), top(13, 12), top(14, 12), top(15, 12), top(15, 11), top(15, 10), top(15, 9), top(15, 8),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
