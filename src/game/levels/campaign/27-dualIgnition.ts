import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const dualIgnition: Level = {
  name: '27 Dual Ignition',
  grid: 'square',
  tiles: area(18, 17, (x, z) => x + z >= 4 && x + z <= 31 && (x !== 8 || z < 7 || z > 9)),
  start: { ...top(7, 11), dir: 0 },
  edges: [],
  obstacles: [top(7, 7), top(5, 7), top(3, 5), top(9, 4), top(13, 5), top(14, 7), top(11, 9), top(2, 11), top(9, 14)],
  energy: [top(7, 8), top(4, 5)],
  powerPaths: { routes: [
    [top(5, 5), top(6, 5), top(7, 5), top(8, 5), top(9, 5), top(10, 5), top(11, 5), top(12, 5), top(12, 4), top(12, 3)],
    [top(13, 3), top(14, 3), top(15, 3), top(15, 4), top(15, 5), top(15, 6), top(15, 7), top(15, 8), top(14, 8), top(13, 8), top(12, 8)],
    [top(12, 9), top(12, 10), top(12, 11), top(12, 12), top(11, 12), top(10, 12), top(9, 12), top(8, 12), top(7, 12), top(6, 12), top(5, 12), top(4, 12), top(3, 12)],
    [top(3, 11), top(3, 10), top(3, 9), top(3, 8), top(2, 8), top(1, 8), top(1, 9), top(1, 10), top(1, 11), top(1, 12), top(1, 13)],
    [top(2, 13), top(3, 13), top(4, 13), top(5, 13), top(6, 13), top(7, 13), top(7, 14), top(7, 15), top(8, 15), top(9, 15), top(10, 15), top(11, 15), top(12, 15), top(13, 15)],
  ] },
  evolution: { timeLimitMs: 24_000, target: 27, energyPower: 1, pathPower: 5, pathUnlockPickups: 2 },
};
