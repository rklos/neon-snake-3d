import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const shieldRelay: Level = {
  name: '25 Shield Relay',
  grid: 'square',
  tiles: area(17, 16, (x, z) => x + z > 3 && x + z < 29),
  start: { ...top(7, 11), dir: 0 },
  edges: [],
  obstacles: [top(4, 6), top(6, 8), top(8, 10), top(8, 7), top(10, 7), top(12, 6), top(14, 8), top(14, 11)],
  pyramids: [top(12, 4), top(10, 4), top(7, 4), top(3, 11), top(4, 12), top(6, 12)],
  energy: [top(7, 8)],
  health: { initial: 1, max: 3, maxLength: 7 },
  shield: { cells: [top(8, 8), top(3, 10)], durationMs: 1_600 },
  powerPaths: {
    routes: [
      [top(8, 8), top(9, 8), top(10, 8), top(11, 8), top(12, 8), top(13, 8), top(13, 7), top(13, 6), top(13, 5), top(13, 4)],
      [
        top(12, 4), top(11, 4), top(10, 4), top(9, 4), top(8, 4), top(7, 4), top(6, 4),
        top(5, 4), top(4, 4), top(3, 4), top(3, 5), top(3, 6), top(3, 7), top(3, 8),
      ],
      [
        top(3, 9), top(3, 10), top(3, 11), top(3, 12), top(4, 12), top(5, 12), top(6, 12),
        top(7, 12), top(8, 12), top(9, 12), top(10, 12), top(11, 12), top(12, 12), top(13, 12),
      ],
      [top(13, 11), top(13, 10), top(13, 9), top(12, 9), top(11, 9), top(10, 9), top(9, 9), top(8, 9), top(7, 9), top(7, 8), top(7, 7), top(7, 6)],
      [top(8, 6), top(9, 6), top(10, 6), top(11, 6), top(11, 5), top(11, 4), top(11, 3), top(11, 2), top(10, 2), top(9, 2), top(8, 2)],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 26, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
