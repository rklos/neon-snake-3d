import type { Level } from '../../../board/board.ts';
import { area, top } from '../../levelGeometry.ts';

export const letterE: Level = {
  name: 'Bonus 05: E',
  grid: 'square',
  tiles: area(13, 15, (x, z) => x <= 2 || z <= 3 || z >= 11 || (z >= 5 && z <= 9 && x <= 9)),
  start: { ...top(8, 1), dir: 3 },
  edges: [],
  obstacles: [],
  energy: [top(1, 4), top(8, 6), top(8, 8), top(1, 10), top(10, 13)],
  evolution: { timeLimitMs: 12000, target: 5, energyPower: 1, pathPower: 0, pathUnlockPickups: 0 },
};
