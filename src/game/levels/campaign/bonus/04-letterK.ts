import type { Level } from '../../../board/board.ts';
import { area, top } from '../../levelGeometry.ts';

export const letterK: Level = {
  name: 'Bonus 04: K',
  grid: 'square',
  tiles: area(14, 15, (x, z) => x <= 2 || Math.abs(x - (2 + Math.abs(z - 7) * 1.4)) <= 2),
  start: { ...top(1, 10), dir: 0 },
  edges: [],
  obstacles: [],
  energy: [top(1, 7), top(10, 1), top(11, 0), top(8, 11), top(12, 14)],
  evolution: { timeLimitMs: 12000, target: 5, energyPower: 1, pathPower: 0, pathUnlockPickups: 0 },
};
