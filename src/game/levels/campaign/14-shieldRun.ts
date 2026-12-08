import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const shieldRun: Level = {
  name: '14 Shield Run',
  grid: 'square',
  tiles: area(12, 15),
  start: { ...top(6, 9), dir: 0 },
  edges: [],
  obstacles: [top(7, 5), top(9, 4), top(5, 3), top(4, 6), top(9, 8), top(7, 10), top(3, 10), top(4, 12)],
  pyramids: [top(10, 6), top(10, 4), top(8, 2), top(7, 8), top(5, 13)],
  energy: [top(6, 6)],
  health: { initial: 2, max: 3, maxLength: 7 },
  shield: { cells: [top(8, 6)], durationMs: 2_500 },
  powerPaths: { routes: [
    [
      top(7, 6), top(8, 6), top(9, 6), top(10, 6), top(10, 5),
      top(10, 4), top(10, 3), top(10, 2), top(9, 2), top(8, 2),
      top(7, 2), top(6, 2), top(5, 2), top(4, 2), top(3, 2),
    ],
    [
      top(3, 3), top(3, 4), top(3, 5), top(3, 6), top(3, 7),
      top(3, 8), top(4, 8), top(5, 8), top(6, 8), top(7, 8),
      top(8, 8), top(8, 9), top(8, 10), top(8, 11),
    ],
    [
      top(7, 11), top(6, 11), top(5, 11), top(4, 11), top(3, 11),
      top(2, 11), top(2, 10), top(2, 9), top(2, 8), top(2, 7),
      top(2, 6), top(1, 6),
    ],
    [
      top(1, 7), top(1, 8), top(1, 9), top(1, 10), top(1, 11),
      top(1, 12), top(1, 13), top(2, 13), top(3, 13), top(4, 13),
      top(5, 13), top(6, 13), top(7, 13), top(8, 13), top(9, 13),
      top(9, 12), top(9, 11), top(9, 10),
    ],
  ] },
  evolution: { timeLimitMs: 28_000, target: 21, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
