import { type Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const doubleBack: Level = {
  name: '03 Double Back',
  grid: 'square',
  tiles: area(13, 14),
  start: { ...top(6, 8), dir: 0 },
  edges: [],
  obstacles: [top(7, 6), top(8, 6), top(10, 4), top(9, 2), top(6, 1), top(5, 3), top(4, 5)],
  energy: [top(6, 5), top(10, 9), top(2, 2)],
  travelPickups: [{ ...top(5, 8), kind: 'hyperspace', destination: { ...top(6, 8), dir: 0 } }],
  bonusLetters: [{ ...top(5, 7), letter: 'A' }],
  powerPaths: { routes: [
    [
      top(7, 5), top(8, 5), top(9, 5), top(9, 4), top(9, 3),
      top(8, 3), top(8, 2),
    ],
    [
      top(7, 2), top(6, 2), top(6, 3), top(6, 4), top(5, 4),
      top(5, 5), top(5, 6),
    ],
  ] },
  evolution: { timeLimitMs: 30_000, target: 9, energyPower: 1, pathPower: 4, pathUnlockPickups: 1 },
};
