import { type Level } from '../../board/board.ts';
import { hexTiles, top } from '../levelGeometry.ts';

export const hexWeave: Level = {
  name: '07 Hex Weave',
  grid: 'hex',
  tiles: hexTiles(6, 8, 8),
  start: { ...top(6, 8), dir: 0 },
  edges: [],
  obstacles: [top(7, 5), top(9, 4), top(9, 8), top(7, 12), top(3, 14), top(1, 12), top(3, 8), top(4, 6)],
  energy: [top(6, 5), top(11, 6), top(3, 11)],
  powerPaths: { routes: [
    [
      top(7, 4), top(8, 3), top(9, 3), top(10, 3), top(10, 4),
      top(10, 5), top(9, 6), top(8, 7), top(8, 8), top(8, 9),
      top(9, 9), top(10, 9),
    ],
    [
      top(10, 10), top(10, 11), top(9, 12), top(8, 13), top(7, 13),
      top(6, 13), top(5, 14), top(4, 15), top(3, 15), top(2, 15),
      top(2, 14), top(2, 13),
    ],
    [
      top(1, 13), top(0, 13), top(0, 12), top(0, 11), top(1, 10),
      top(2, 9), top(2, 8), top(2, 7), top(3, 6), top(4, 5),
      top(5, 5), top(6, 4),
    ],
  ] },
  evolution: { timeLimitMs: 28_000, target: 16, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
