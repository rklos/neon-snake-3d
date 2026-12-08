import { type Level } from '../../board/board.ts';
import { hexTiles, top } from '../levelGeometry.ts';

export const tempoSpiral: Level = {
  name: '10 Tempo Spiral',
  grid: 'hex',
  tiles: hexTiles(6, 8, 8),
  start: { ...top(6, 8), dir: 0 },
  edges: [],
  obstacles: [top(7, 5), top(9, 3), top(7, 7), top(9, 8), top(5, 12), top(1, 12), top(1, 8), top(3, 4), top(5, 3), top(7, 10)],
  energy: [top(6, 5), top(11, 6), top(4, 9)],
  speedCells: [
    { ...top(8, 3), speed: 'fast', steps: 3 },
    { ...top(10, 5), speed: 'slow', steps: 2 },
    { ...top(2, 9), speed: 'fast', steps: 3 },
    { ...top(6, 1), speed: 'slow', steps: 2 },
    { ...top(8, 7), speed: 'fast', steps: 3 },
  ],
  powerPaths: { routes: [
    [
      top(7, 4), top(8, 3), top(8, 4), top(8, 5), top(9, 5),
      top(10, 5), top(9, 6), top(8, 7), top(8, 8), top(8, 9),
      top(7, 9), top(6, 10), top(5, 11), top(4, 11),
    ],
    [
      top(3, 12), top(2, 13), top(1, 13), top(0, 13), top(0, 12),
      top(0, 11), top(1, 10), top(2, 9), top(1, 9), top(0, 9),
      top(0, 8), top(0, 7),
    ],
    [
      top(1, 6), top(2, 5), top(3, 5), top(4, 5), top(4, 4),
      top(4, 3), top(5, 2), top(6, 1), top(6, 2), top(6, 3),
      top(7, 3), top(8, 2),
    ],
    [
      top(9, 2), top(10, 2), top(10, 3), top(10, 4), top(9, 5),
      top(8, 6), top(8, 7), top(8, 8), top(7, 9), top(6, 10),
      top(5, 10), top(4, 10),
    ],
  ] },
  evolution: { timeLimitMs: 28_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
