import type { Level } from '../../board/board.ts';
import { area, bottom, top } from '../levelGeometry.ts';

export const underShield: Level = {
  name: '15 Under Shield',
  grid: 'square',
  tiles: area(14, 14, (x, z) => (x !== 12 || z !== 3) && (x !== 3 || z !== 11)),
  start: { ...top(6, 8), dir: 0 },
  edges: [
    { from: { ...top(11, 3), dir: 1 }, to: { ...bottom(11, 3), dir: 3 } },
    { from: { ...bottom(4, 11), dir: 3 }, to: { ...top(4, 11), dir: 1 } },
  ],
  obstacles: [top(7, 4), top(10, 7), top(3, 5), top(4, 7), top(7, 2), top(11, 8), bottom(6, 4), bottom(10, 8)],
  pyramids: [bottom(9, 3), bottom(7, 3), bottom(5, 4), top(9, 5)],
  energy: [top(6, 5)],
  health: { initial: 2, max: 3, maxLength: 7 },
  shield: { cells: [top(8, 5)], durationMs: 2_000 },
  powerPaths: {
    crossings: [{ ...top(11, 3), dir: 1, afterRoute: 1 }, { ...bottom(4, 11), dir: 3, afterRoute: 3 }],
    routes: [
      [top(7, 5), top(8, 5), top(9, 5), top(10, 5), top(10, 4), top(10, 3), top(11, 3)],
      [
        bottom(10, 3), bottom(9, 3), bottom(8, 3), bottom(7, 3), bottom(6, 3),
        bottom(5, 3), bottom(5, 4), bottom(5, 5), bottom(5, 6), bottom(5, 7),
        bottom(6, 7), bottom(7, 7), bottom(8, 7),
      ],
      [
        bottom(9, 7), bottom(10, 7), bottom(11, 7), bottom(11, 8), bottom(11, 9),
        bottom(11, 10), bottom(11, 11), bottom(10, 11), bottom(9, 11), bottom(8, 11),
        bottom(7, 11), bottom(6, 11), bottom(5, 11), bottom(4, 11),
      ],
      [
        top(4, 10), top(4, 9), top(3, 9), top(2, 9), top(2, 8), top(2, 7), top(2, 6),
        top(2, 5), top(2, 4), top(2, 3), top(3, 3), top(4, 3), top(5, 3), top(6, 3),
      ],
      [
        top(7, 3), top(8, 3), top(9, 3), top(9, 4), top(9, 5), top(9, 6), top(10, 6),
        top(11, 6), top(12, 6), top(12, 7), top(12, 8), top(12, 9), top(12, 10),
      ],
    ],
  },
  evolution: { timeLimitMs: 28_000, target: 26, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
