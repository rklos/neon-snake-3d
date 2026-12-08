import type { Level } from '../../../board/board.ts';
import { area, top } from '../../levelGeometry.ts';

export const finalLetterS: Level = {
  name: 'Bonus 06: S',
  grid: 'square',
  tiles: area(15, 17, (x, z) => z <= 3 || (z >= 7 && z <= 9) || z >= 13 || (z < 7 ? x <= 3 : x >= 11)),
  start: { ...top(10, 1), dir: 3 },
  edges: [],
  obstacles: [top(7, 1), top(1, 5), top(7, 8), top(13, 12), top(7, 15)],
  energy: [top(6, 2), top(2, 6), top(8, 7), top(12, 12), top(8, 14), top(1, 15)],
  evolution: { timeLimitMs: 12000, target: 6, energyPower: 1, pathPower: 0, pathUnlockPickups: 0 },
};
