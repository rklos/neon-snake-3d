import type { Level } from '../../board/board.ts';
import { area, bottom, top } from '../levelGeometry.ts';

export const splitDescent: Level = {
  name: '26 Split Descent',
  grid: 'square',
  tiles: area(19, 16, (x, z) => (z < 6 || x < 8 || x > 10) && (x !== 15 || z !== 3)),
  start: { ...top(5, 10), dir: 0 },
  edges: [
    { from: { ...top(7, 7), dir: 1 }, to: { ...bottom(7, 7), dir: 3 } },
    { from: { ...bottom(7, 11), dir: 1 }, to: { ...bottom(11, 11), dir: 1 } },
    { from: { ...bottom(11, 11), dir: 3 }, to: { ...bottom(7, 11), dir: 3 } },
    { from: { ...bottom(15, 4), dir: 0 }, to: { ...top(15, 4), dir: 2 } },
  ],
  obstacles: [top(4, 8), top(6, 8), top(13, 9), top(16, 10), bottom(3, 10), bottom(6, 10), bottom(12, 10), bottom(14, 7)],
  energy: [top(5, 7)],
  powerPaths: {
    crossings: [{ ...top(7, 7), dir: 1, afterRoute: 1 }, { ...bottom(15, 4), dir: 0, afterRoute: 3 }],
    routes: [
      [top(6, 7), top(7, 7)],
      [
        bottom(6, 7), bottom(5, 7), bottom(4, 7), bottom(4, 8), bottom(4, 9), bottom(4, 10),
        bottom(4, 11), bottom(5, 11), bottom(6, 11), bottom(7, 11), bottom(11, 11), bottom(12, 11),
        bottom(13, 11), bottom(14, 11), bottom(15, 11),
      ],
      [bottom(15, 10), bottom(15, 9), bottom(15, 8), bottom(15, 7), bottom(15, 6), bottom(15, 5), bottom(15, 4)],
      [top(15, 5), top(15, 6), top(15, 7), top(15, 8), top(14, 8), top(13, 8), top(12, 8), top(11, 8)],
      [top(11, 9), top(11, 10), top(11, 11), top(11, 12), top(12, 12), top(13, 12), top(14, 12), top(15, 12), top(15, 11), top(15, 10)],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 26, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
