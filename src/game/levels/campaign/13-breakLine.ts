import { type Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const breakLine: Level = {
  name: '13 Break Line',
  grid: 'square',
  tiles: area(13, 14),
  start: { ...top(6, 8), dir: 0 },
  edges: [],
  obstacles: [top(2, 5), top(4, 4), top(8, 3), top(10, 6), top(7, 10), top(4, 11), top(5, 12), top(4, 8)],
  pyramids: [top(3, 3), top(9, 6), top(5, 13), top(5, 7)],
  energy: [top(6, 5), top(11, 11)],
  energyMax: [top(9, 8)],
  dronePickups: [top(1, 7)],
  boostPickups: [{ ...top(1, 3), kind: 'boost' }],
  seekers: [
    { kind: 'red', route: [top(1, 2), top(1, 3), top(1, 4), top(1, 3)] },
    { kind: 'green', route: [top(1, 5), top(1, 6), top(1, 7), top(1, 6)] },
  ],
  health: { initial: 4, max: 5, maxLength: 7 },
  powerPaths: { routes: [
    [
      top(5, 5), top(4, 5), top(3, 5), top(3, 4), top(3, 3),
      top(3, 2), top(4, 2), top(5, 2), top(6, 2), top(7, 2),
      top(8, 2), top(9, 2), top(9, 3), top(9, 4),
    ],
    [
      top(9, 5), top(9, 6), top(9, 7), top(8, 7), top(7, 7),
      top(6, 7), top(6, 8), top(6, 9), top(7, 9), top(8, 9),
      top(9, 9), top(10, 9), top(10, 10), top(10, 11),
    ],
    [
      top(9, 11), top(8, 11), top(7, 11), top(7, 12), top(7, 13),
      top(6, 13), top(5, 13), top(4, 13), top(3, 13), top(3, 12),
      top(3, 11), top(3, 10), top(3, 9),
    ],
    [
      top(3, 8), top(3, 7), top(3, 6), top(3, 5), top(4, 5),
      top(5, 5), top(5, 6), top(5, 7), top(5, 8), top(6, 8),
      top(7, 8), top(7, 7), top(7, 6),
    ],
  ] },
  evolution: { timeLimitMs: 28_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
