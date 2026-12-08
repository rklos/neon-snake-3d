import type { Level } from '../../../board/board.ts';
import { area, top } from '../../levelGeometry.ts';

export const letterA: Level = {
  name: 'Bonus 03: A',
  grid: 'square',
  tiles: area(15, 15, (x, z) => {
    const offset = z * 5 / 14;
    return Math.abs(Math.abs(x - 7) - offset) <= 2 || (z >= 8 && z <= 10 && x >= 3 && x <= 11);
  }),
  start: { ...top(3, 10), dir: 0 },
  edges: [],
  obstacles: [],
  energy: [top(7, 1), top(10, 7), top(7, 9), top(4, 9), top(2, 14)],
  evolution: { timeLimitMs: 12000, target: 5, energyPower: 1, pathPower: 0, pathUnlockPickups: 0 },
};
