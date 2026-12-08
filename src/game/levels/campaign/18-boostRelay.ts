import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const boostRelay: Level = {
  name: '18 Boost Relay',
  grid: 'square',
  tiles: area(17, 17, (x, z) => x + z > 2 && x + z <= 30),
  start: { ...top(6, 10), dir: 0 },
  edges: [],
  obstacles: [top(7, 8), top(10, 8), top(13, 5), top(10, 3), top(3, 5), top(3, 9), top(4, 12), top(14, 14)],
  energy: [top(6, 7)],
  bonusLetters: [
    { ...top(7, 7), letter: 'S' },
    { ...top(11, 7), letter: 'N' },
    { ...top(14, 6), letter: 'A' },
    { ...top(14, 2), letter: 'K' },
    { ...top(10, 2), letter: 'E' },
    { ...top(6, 2), letter: 'S' },
  ],
  boostPickups: [{ ...top(8, 11), kind: 'boostMax' }],
  powerPaths: {
    routes: [
      [
        top(7, 7), top(8, 7), top(9, 7), top(10, 7), top(11, 7), top(12, 7), top(13, 7), top(14, 7),
        top(14, 6), top(14, 5), top(14, 4), top(14, 3), top(14, 2),
        top(13, 2), top(12, 2), top(11, 2), top(10, 2), top(9, 2), top(8, 2), top(7, 2),
        top(6, 2), top(5, 2), top(4, 2), top(3, 2), top(2, 2),
      ],
      [
        top(2, 3), top(2, 4), top(2, 5), top(2, 6), top(2, 7), top(2, 8), top(2, 9), top(2, 10), top(2, 11),
        top(3, 11), top(4, 11), top(5, 11), top(6, 11), top(7, 11), top(8, 11), top(9, 11), top(10, 11), top(11, 11),
      ],
      [
        top(11, 10), top(11, 9), top(11, 8), top(11, 7), top(11, 6),
        top(10, 6), top(9, 6), top(8, 6), top(7, 6), top(6, 6), top(5, 6),
        top(5, 7), top(5, 8), top(5, 9), top(5, 10), top(5, 11), top(5, 12), top(5, 13), top(5, 14), top(5, 15),
      ],
      [
        top(6, 15), top(7, 15), top(8, 15), top(9, 15), top(10, 15), top(11, 15), top(12, 15), top(13, 15), top(14, 15), top(15, 15),
        top(15, 14), top(15, 13), top(15, 12), top(15, 11), top(15, 10),
        top(14, 10), top(13, 10), top(12, 10), top(11, 10),
      ],
    ],
  },
  evolution: { timeLimitMs: 17_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
