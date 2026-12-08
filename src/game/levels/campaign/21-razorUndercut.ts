import { tileKey, type Level } from '../../board/board.ts';
import { bottom, hexTiles, top } from '../levelGeometry.ts';

const tiles = hexTiles(7, 9, 8);
tiles.delete(tileKey(top(11, 4)));
tiles.delete(tileKey(top(5, 3)));

export const razorUndercut: Level = {
  name: '21 Razor Undercut',
  grid: 'hex',
  tiles,
  start: { ...top(7, 9), dir: 0 },
  edges: [
    { from: { ...top(12, 4), dir: 5 }, to: { ...bottom(12, 4), dir: 2 } },
    { from: { ...bottom(5, 4), dir: 0 }, to: { ...top(5, 4), dir: 3 } },
  ],
  obstacles: [top(7, 5), top(10, 5), top(8, 7), top(10, 9), top(3, 10), bottom(11, 9), bottom(6, 9), bottom(6, 6)],
  energy: [top(7, 6)],
  powerPaths: {
    crossings: [{ ...top(12, 4), dir: 5, afterRoute: 1 }, { ...bottom(5, 4), dir: 0, afterRoute: 2 }],
    routes: [
      [top(8, 6), top(9, 6), top(10, 6), top(11, 6), top(12, 6), top(12, 5), top(12, 4)],
      [
        bottom(12, 5), bottom(12, 6), bottom(12, 7), bottom(12, 8), bottom(12, 9), bottom(12, 10),
        bottom(11, 10), bottom(10, 10), bottom(9, 10), bottom(8, 10), bottom(7, 10), bottom(6, 10),
        bottom(5, 10), bottom(5, 9), bottom(5, 8), bottom(5, 7), bottom(5, 6), bottom(5, 5), bottom(5, 4),
      ],
      [
        top(5, 5), top(5, 6), top(6, 5), top(7, 4), top(8, 3), top(9, 3), top(10, 3), top(11, 3),
        top(12, 3), top(13, 3), top(13, 4), top(13, 5), top(13, 6), top(13, 7), top(13, 8), top(13, 9), top(13, 10),
      ],
      [
        top(12, 10), top(11, 10), top(10, 10), top(9, 10), top(8, 11), top(7, 12), top(6, 13),
        top(5, 13), top(4, 13), top(3, 13), top(2, 13), top(2, 12), top(2, 11), top(2, 10), top(2, 9),
        top(2, 8), top(3, 7), top(4, 6),
      ],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
