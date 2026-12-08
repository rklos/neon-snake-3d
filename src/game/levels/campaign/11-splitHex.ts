import { tileKey, type Level } from '../../board/board.ts';
import { bottom, hexTiles, top } from '../levelGeometry.ts';

const tiles = hexTiles(6, 8, 8);
tiles.delete(tileKey(top(3, 11)));
tiles.delete(tileKey(top(1, 9)));

export const splitHex: Level = {
  name: '11 Split Hex',
  grid: 'hex',
  tiles,
  start: { ...top(6, 8), dir: 0 },
  edges: [
    { from: { ...top(4, 11), dir: 5 }, to: { ...bottom(4, 11), dir: 2 } },
    { from: { ...bottom(2, 9), dir: 5 }, to: { ...top(2, 9), dir: 2 } },
  ],
  obstacles: [top(4, 6), top(5, 4), top(7, 3), top(8, 6), top(7, 11), top(5, 13), bottom(6, 12), bottom(6, 8), bottom(4, 8)],
  energy: [top(6, 5), top(11, 6), bottom(6, 9)],
  powerPaths: {
    crossings: [{ ...top(4, 11), dir: 5, afterRoute: 2 }, { ...bottom(2, 9), dir: 5, afterRoute: 3 }],
    routes: [
      [
        top(5, 5), top(4, 5), top(4, 4), top(5, 3), top(6, 2),
        top(7, 2), top(8, 2), top(9, 2), top(9, 3), top(9, 4),
        top(8, 5), top(7, 6), top(6, 7), top(6, 8),
      ],
      [
        top(6, 9), top(6, 10), top(7, 10), top(8, 10), top(8, 11),
        top(8, 12), top(7, 13), top(6, 14), top(5, 14), top(4, 14),
        top(4, 13), top(4, 12), top(4, 11),
      ],
      [
        bottom(5, 11), bottom(6, 11), bottom(7, 10), bottom(8, 9), bottom(8, 8),
        bottom(8, 7), bottom(7, 7), bottom(6, 7), bottom(5, 8), bottom(4, 9),
        bottom(3, 9), bottom(2, 9),
      ],
      [
        top(2, 8), top(2, 7), top(3, 6), top(4, 5), top(5, 5),
        top(6, 5), top(7, 4), top(8, 3), top(9, 3), top(10, 3),
        top(10, 4), top(10, 5), top(9, 6), top(8, 7),
      ],
    ],
  },
  evolution: { timeLimitMs: 28_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
