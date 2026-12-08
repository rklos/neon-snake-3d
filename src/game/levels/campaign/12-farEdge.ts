import { type Level } from '../../board/board.ts';
import { hexTiles, top } from '../levelGeometry.ts';

export const farEdge: Level = {
  name: '12 Far Edge',
  grid: 'hex',
  tiles: hexTiles(6, 8, 8),
  start: { ...top(6, 8), dir: 0 },
  edges: [
    { from: { ...top(10, 0), dir: 0 }, to: { ...top(4, 16), dir: 0 } },
    { from: { ...top(4, 16), dir: 3 }, to: { ...top(10, 0), dir: 3 } },
  ],
  obstacles: [top(11, 0), top(7, 3), top(9, 1), top(3, 15), top(6, 13), top(9, 10), top(12, 4), top(11, 2), top(5, 6), top(2, 7)],
  energy: [top(6, 5), top(11, 8), top(3, 10)],
  bonusLetters: [
    { ...top(7, 4), letter: 'S' },
    { ...top(10, 2), letter: 'N' },
    { ...top(4, 15), letter: 'A' },
    { ...top(7, 12), letter: 'K' },
    { ...top(10, 9), letter: 'E' },
    { ...top(8, 7), letter: 'S' },
  ],
  powerPaths: { routes: [
    [
      top(7, 4), top(8, 3), top(9, 3), top(10, 3), top(10, 2),
      top(10, 1), top(10, 0), top(4, 16), top(4, 15), top(4, 14),
      top(5, 13), top(6, 12), top(7, 12), top(8, 12), top(9, 11),
      top(10, 10), top(10, 9), top(10, 8), top(9, 8), top(8, 8),
      top(8, 7), top(8, 6),
    ],
    [
      top(9, 5), top(10, 4), top(10, 5), top(10, 6), top(11, 6),
      top(12, 6), top(13, 5), top(14, 4), top(14, 3), top(14, 2),
      top(13, 2), top(12, 2), top(12, 1), top(12, 0),
    ],
    [
      top(11, 1), top(10, 1), top(9, 2), top(8, 3), top(8, 4),
      top(8, 5), top(7, 6), top(6, 7), top(5, 7), top(4, 7),
      top(3, 8), top(2, 9), top(1, 9), top(0, 9), top(0, 8),
      top(0, 7),
    ],
  ] },
  evolution: { timeLimitMs: 28_000, target: 16, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
