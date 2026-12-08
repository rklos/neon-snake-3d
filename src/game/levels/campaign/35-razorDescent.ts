import { tileKey, type Level } from '../../board/board.ts';
import { bottom, hexTiles, top } from '../levelGeometry.ts';

const tiles = hexTiles(8, 8, 9);
for (const [x, z] of [[10, 8], [11, 8], [10, 9], [11, 9]]) {
  tiles.delete(tileKey(top(x, z)));
}

export const razorDescent: Level = {
  name: '35 Razor Descent',
  grid: 'hex',
  tiles,
  start: { ...top(7, 10), dir: 0 },
  edges: [{ from: { ...top(9, 9), dir: 1 }, to: { ...bottom(9, 9), dir: 4 } }],
  obstacles: [top(7, 6), top(9, 6), top(12, 4), top(6, 3), top(3, 7), top(5, 10),
    bottom(5, 12), bottom(10, 12), bottom(13, 9), bottom(12, 7), bottom(8, 9)],
  energy: [top(7, 7)],
  powerPaths: {
    crossings: [{ ...top(9, 9), dir: 1, afterRoute: 4 }],
    routes: [
      [top(8, 7), top(9, 7), top(10, 7), top(11, 7), top(12, 6), top(13, 5), top(14, 4), top(15, 3)],
      [top(15, 2), top(14, 2), top(13, 2), top(12, 2), top(11, 2), top(10, 2), top(9, 2), top(8, 2), top(7, 2), top(6, 2)],
      [top(5, 3), top(4, 4), top(3, 5), top(2, 6), top(2, 7), top(2, 8), top(2, 9), top(2, 10), top(2, 11)],
      [top(3, 11), top(4, 11), top(5, 11), top(6, 11), top(7, 11), top(8, 10), top(9, 9)],
      [
        bottom(8, 10), bottom(7, 11), bottom(6, 12), bottom(5, 13), bottom(6, 13),
        bottom(7, 13), bottom(8, 13), bottom(9, 13), bottom(10, 13), bottom(11, 13),
      ],
      [bottom(12, 12), bottom(13, 11), bottom(14, 10), bottom(14, 9), bottom(14, 8), bottom(14, 7), bottom(14, 6)],
      [bottom(13, 6), bottom(12, 6), bottom(11, 6), bottom(10, 6), bottom(9, 7), bottom(8, 8), bottom(7, 9), bottom(6, 10), bottom(5, 11)],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 36, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
