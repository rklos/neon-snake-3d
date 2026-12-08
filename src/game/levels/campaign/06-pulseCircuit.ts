import { type Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const pulseCircuit: Level = {
  name: '06 Pulse Circuit',
  grid: 'square',
  tiles: area(13, 14),
  start: { ...top(6, 8), dir: 0 },
  edges: [],
  obstacles: [top(6, 2), top(9, 3), top(8, 6), top(11, 5), top(10, 10), top(8, 10), top(4, 7), top(3, 4), top(2, 8), top(3, 11)],
  energy: [top(6, 5), top(11, 8), top(2, 2)],
  bonusLetters: [
    { ...top(4, 6), letter: 'S' },
    { ...top(4, 4), letter: 'N' },
    { ...top(4, 3), letter: 'A' },
    { ...top(4, 2), letter: 'K' },
    { ...top(5, 2), letter: 'E' },
    { ...top(5, 3), letter: 'S' },
  ],
  powerPaths: { routes: [
    [
      top(6, 4), top(6, 3), top(7, 3), top(8, 3), top(8, 4),
      top(8, 5), top(9, 5), top(10, 5),
    ],
    [
      top(10, 6), top(10, 7), top(10, 8), top(10, 9), top(9, 9),
      top(8, 9), top(8, 8), top(8, 7), top(7, 7), top(6, 7),
      top(5, 7),
    ],
    [
      top(5, 6), top(5, 5), top(4, 5), top(3, 5), top(3, 6),
      top(3, 7), top(3, 8), top(3, 9), top(3, 10), top(4, 10),
      top(5, 10), top(6, 10), top(7, 10),
    ],
  ] },
  evolution: { timeLimitMs: 28_000, target: 16, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
