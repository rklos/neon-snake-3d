import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const reserveCircuit: Level = {
  name: '33 Reserve Circuit',
  grid: 'square',
  tiles: area(20, 18, (x, z) => x + z >= 4 && x + z <= 33 && !(x >= 9 && x <= 11 && z >= 8 && z <= 12)),
  start: { ...top(7, 12), dir: 0 },
  edges: [],
  obstacles: [top(6, 8), top(8, 7), top(12, 6), top(17, 9), top(15, 12), top(5, 13), top(4, 8), top(8, 3)],
  pyramids: [top(7, 7), top(11, 5), top(13, 9), top(16, 13), top(13, 14), top(6, 14), top(3, 8), top(8, 4)],
  energy: [top(7, 9)],
  energyMax: [top(14, 5), top(17, 10)],
  health: { initial: 4, max: 8, maxLength: 7 },
  powerPaths: {
    routes: [
      [top(7, 8), top(7, 7), top(7, 6), top(7, 5), top(8, 5), top(9, 5), top(10, 5), top(11, 5), top(12, 5), top(13, 5)],
      [top(13, 6), top(13, 7), top(13, 8), top(13, 9), top(13, 10), top(14, 10), top(15, 10), top(16, 10)],
      [top(16, 11), top(16, 12), top(16, 13), top(16, 14), top(15, 14), top(14, 14), top(13, 14), top(12, 14), top(11, 14)],
      [top(10, 14), top(9, 14), top(8, 14), top(7, 14), top(6, 14), top(6, 13), top(6, 12), top(6, 11), top(6, 10)],
      [top(5, 10), top(4, 10), top(3, 10), top(3, 9), top(3, 8), top(3, 7), top(3, 6), top(3, 5), top(3, 4)],
      [top(4, 4), top(5, 4), top(6, 4), top(7, 4), top(8, 4), top(9, 4), top(10, 4), top(10, 5), top(10, 6)],
    ],
  },
  evolution: { timeLimitMs: 24_000, target: 31, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
