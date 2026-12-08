import type { Level } from '../../board/board.ts';
import { area, bottom, top } from '../levelGeometry.ts';

export const tempoUndercut: Level = {
  name: '19 Tempo Undercut',
  grid: 'square',
  tiles: area(19, 16, (x, z) => (x !== 14 || z !== 2) && (x !== 4 || z !== 1)),
  start: { ...top(6, 10), dir: 0 },
  edges: [
    { from: { ...top(14, 3), dir: 0 }, to: { ...bottom(14, 3), dir: 2 } },
    { from: { ...bottom(4, 2), dir: 0 }, to: { ...top(4, 2), dir: 2 } },
  ],
  obstacles: [top(7, 8), top(10, 6), top(15, 5), top(5, 6), top(14, 9), bottom(13, 7), bottom(5, 7), bottom(6, 9)],
  energy: [top(6, 7)],
  speedCells: [
    { ...top(10, 7), speed: 'fast', steps: 4 },
    { ...bottom(14, 3), speed: 'slow', steps: 4 },
    { ...bottom(10, 8), speed: 'fast', steps: 6 },
    { ...top(4, 2), speed: 'fast', steps: 5 },
    { ...top(16, 8), speed: 'slow', steps: 4 },
  ],
  powerPaths: {
    crossings: [{ ...top(14, 3), dir: 0, afterRoute: 1 }, { ...bottom(4, 2), dir: 0, afterRoute: 2 }],
    routes: [
      [
        top(7, 7), top(8, 7), top(9, 7), top(10, 7), top(11, 7), top(12, 7), top(13, 7),
        top(14, 7), top(14, 6), top(14, 5), top(14, 4), top(14, 3),
      ],
      [
        bottom(14, 4), bottom(14, 5), bottom(14, 6), bottom(14, 7), bottom(14, 8),
        bottom(13, 8), bottom(12, 8), bottom(11, 8), bottom(10, 8), bottom(9, 8),
        bottom(8, 8), bottom(7, 8), bottom(6, 8), bottom(5, 8), bottom(4, 8),
        bottom(4, 7), bottom(4, 6), bottom(4, 5), bottom(4, 4), bottom(4, 3), bottom(4, 2),
      ],
      [
        top(4, 3), top(4, 4), top(4, 5), top(5, 5), top(6, 5), top(7, 5), top(8, 5),
        top(9, 5), top(10, 5), top(11, 5), top(11, 4), top(11, 3), top(11, 2), top(11, 1),
        top(12, 1), top(13, 1), top(14, 1), top(15, 1), top(16, 1), top(16, 2),
        top(16, 3), top(16, 4), top(16, 5), top(16, 6), top(16, 7), top(16, 8), top(16, 9), top(16, 10),
      ],
      [
        top(15, 10), top(14, 10), top(13, 10), top(13, 9), top(13, 8), top(13, 7),
        top(12, 7), top(11, 7), top(10, 7), top(9, 7), top(8, 7), top(7, 7), top(6, 7),
        top(6, 8), top(6, 9), top(6, 10), top(6, 11), top(7, 11), top(8, 11), top(9, 11), top(10, 11),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
