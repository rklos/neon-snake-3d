import type { Level } from '../../board/board.ts';
import { area, bottom, top } from '../levelGeometry.ts';

export const counterflow: Level = {
  name: '28 Counterflow',
  grid: 'square',
  tiles: area(19, 16, (x, z) => x + z >= 3 && x + z <= 31 && (x !== 11 || z !== 4)),
  start: { ...top(6, 10), dir: 0 },
  edges: [
    { from: { ...top(18, 7), dir: 1 }, to: { ...top(0, 7), dir: 1 } },
    { from: { ...bottom(0, 4), dir: 3 }, to: { ...bottom(18, 4), dir: 3 } },
    { from: { ...top(10, 4), dir: 1 }, to: { ...bottom(10, 4), dir: 3 } },
  ],
  obstacles: [top(7, 8), top(2, 6), top(4, 5), top(10, 5), top(13, 6), bottom(4, 5), bottom(14, 6), bottom(12, 9), bottom(10, 12)],
  energy: [top(6, 7)],
  powerPaths: {
    crossings: [{ ...top(10, 4), dir: 1, afterRoute: 2 }],
    routes: [
      [
        top(7, 7), top(8, 7), top(9, 7), top(10, 7), top(11, 7), top(12, 7), top(13, 7),
        top(14, 7), top(15, 7), top(16, 7), top(17, 7), top(18, 7), top(0, 7),
      ],
      [
        top(1, 7), top(2, 7), top(3, 7), top(3, 6), top(3, 5), top(3, 4),
        top(4, 4), top(5, 4), top(6, 4), top(7, 4), top(8, 4), top(9, 4), top(10, 4),
      ],
      [
        bottom(9, 4), bottom(8, 4), bottom(7, 4), bottom(6, 4), bottom(5, 4), bottom(4, 4),
        bottom(3, 4), bottom(2, 4), bottom(1, 4), bottom(0, 4), bottom(18, 4), bottom(17, 4),
        bottom(16, 4), bottom(15, 4), bottom(15, 5), bottom(15, 6), bottom(15, 7), bottom(15, 8), bottom(15, 9), bottom(15, 10),
      ],
      [
        bottom(14, 10), bottom(13, 10), bottom(12, 10), bottom(11, 10), bottom(10, 10), bottom(9, 10),
        bottom(8, 10), bottom(8, 11), bottom(8, 12), bottom(8, 13),
      ],
      [
        bottom(9, 13), bottom(10, 13), bottom(11, 13), bottom(12, 13), bottom(13, 13), bottom(14, 13),
        bottom(14, 12), bottom(14, 11), bottom(15, 11), bottom(16, 11), bottom(17, 11),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 26, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
