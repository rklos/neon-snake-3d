import { tileKey, type Level } from '../../board/board.ts';
import { bottom, hexTiles, top } from '../levelGeometry.ts';

const tiles = hexTiles(6, 8, 8);
tiles.delete(tileKey(top(3, 12)));

export const hexHollow: Level = {
  name: '09 Hex Hollow',
  grid: 'hex',
  tiles,
  start: { ...top(6, 8), dir: 0 },
  edges: [{ from: { ...top(2, 13), dir: 1 }, to: { ...bottom(2, 13), dir: 4 } }],
  obstacles: [top(7, 5), top(9, 4), top(9, 8), top(7, 12), top(3, 14), bottom(3, 14), bottom(5, 10), bottom(7, 8), bottom(9, 11)],
  energy: [top(6, 5), top(11, 6), bottom(7, 11)],
  powerPaths: {
    crossings: [{ ...top(2, 13), dir: 1, afterRoute: 2 }],
    routes: [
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
        bottom(2, 14), bottom(2, 15), bottom(3, 15), bottom(4, 15), bottom(5, 14),
        bottom(6, 13), bottom(6, 12), bottom(6, 11), bottom(5, 11), bottom(4, 11),
        bottom(4, 10), bottom(4, 9), bottom(5, 8), bottom(6, 7),
      ],
      [
        bottom(7, 7), bottom(8, 7), bottom(8, 8), bottom(8, 9), bottom(9, 9),
        bottom(10, 9), bottom(10, 10), bottom(10, 11), bottom(9, 12), bottom(8, 13),
        bottom(7, 13), bottom(6, 13), bottom(5, 14), bottom(4, 15),
      ],
    ],
  },
  evolution: { timeLimitMs: 28_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
