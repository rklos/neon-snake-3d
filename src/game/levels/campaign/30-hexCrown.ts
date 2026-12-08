import { tileKey, type Level } from '../../board/board.ts';
import { hexTiles, top } from '../levelGeometry.ts';

const tiles = hexTiles(8, 8, 9);
for (let x = 8; x <= 10; x++) {
  for (let z = 8; z <= 10; z++) {
    tiles.delete(tileKey(top(x, z)));
  }
}

export const hexCrown: Level = {
  name: '30 Hex Crown',
  grid: 'hex',
  tiles,
  start: { ...top(7, 10), dir: 0 },
  edges: [],
  obstacles: [top(7, 6), top(10, 5), top(13, 4), top(16, 5), top(14, 8), top(11, 10), top(5, 11), top(2, 8), top(4, 5), top(7, 3)],
  energy: [top(7, 7)],
  bonusLetters: [
    { ...top(8, 7), letter: 'S' },
    { ...top(12, 7), letter: 'N' },
    { ...top(15, 3), letter: 'A' },
    { ...top(12, 2), letter: 'K' },
    { ...top(8, 2), letter: 'E' },
    { ...top(4, 3), letter: 'S' },
  ],
  powerPaths: {
    routes: [
      [top(8, 7), top(9, 7), top(10, 7), top(11, 7), top(12, 7), top(13, 6), top(14, 5), top(15, 4), top(15, 3), top(15, 2)],
      [top(14, 2), top(13, 2), top(12, 2), top(11, 2), top(10, 2), top(9, 2), top(8, 2), top(7, 2), top(6, 2), top(5, 2)],
      [top(4, 3), top(3, 4), top(2, 5), top(1, 6), top(0, 7), top(0, 8), top(0, 9), top(0, 10), top(0, 11), top(0, 12)],
      [top(1, 12), top(2, 12), top(3, 12), top(4, 12), top(5, 12), top(6, 12), top(7, 12)],
      [top(8, 12), top(9, 12), top(10, 12), top(11, 12), top(12, 12), top(13, 11), top(14, 10), top(15, 9)],
      [top(15, 8), top(15, 7), top(15, 6), top(14, 6), top(13, 6), top(12, 6), top(11, 6), top(11, 5), top(11, 4)],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 31, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
