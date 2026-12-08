import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const energyReserve: Level = {
  name: '16 Energy Reserve',
  grid: 'square',
  tiles: area(14, 15, (x, z) => !(x === 0 && z > 5)),
  start: { ...top(6, 8), dir: 0 },
  edges: [],
  obstacles: [top(1, 5), top(3, 5), top(5, 6), top(8, 6), top(10, 4), top(11, 9), top(3, 12), top(11, 12)],
  pyramids: [top(10, 5), top(7, 2), top(2, 6), top(5, 11), top(8, 7), top(4, 8), top(12, 12)],
  energy: [top(6, 5)],
  energyMax: [top(1, 3)],
  health: { initial: 4, max: 6, maxLength: 7 },
  powerPaths: {
    routes: [
      [
        top(7, 5), top(8, 5), top(9, 5), top(10, 5), top(11, 5),
        top(11, 4), top(11, 3), top(11, 2), top(10, 2), top(9, 2),
        top(8, 2), top(7, 2), top(6, 2), top(5, 2), top(4, 2), top(3, 2), top(2, 2),
      ],
      [
        top(2, 4), top(2, 5), top(2, 6), top(2, 7), top(2, 8), top(2, 9), top(2, 10), top(2, 11),
        top(3, 11), top(4, 11), top(5, 11), top(6, 11), top(7, 11), top(8, 11), top(9, 11), top(10, 11),
      ],
      [
        top(10, 10), top(10, 9), top(10, 8), top(10, 7), top(9, 7), top(8, 7), top(7, 7), top(6, 7),
        top(5, 7), top(4, 7), top(4, 8), top(4, 9), top(5, 9), top(6, 9), top(7, 9),
      ],
      [
        top(7, 8), top(8, 8), top(9, 8), top(10, 8), top(11, 8), top(12, 8),
        top(12, 9), top(12, 10), top(12, 11), top(12, 12), top(12, 13),
        top(11, 13), top(10, 13), top(9, 13), top(8, 13), top(7, 13), top(6, 13), top(5, 13), top(4, 13), top(3, 13), top(2, 13),
      ],
    ],
  },
  evolution: { timeLimitMs: 28_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
