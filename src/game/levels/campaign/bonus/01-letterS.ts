import type { Level } from '../../../board/board.ts';
import { area, top } from '../../levelGeometry.ts';

export const letterBend: Level = {
  name: 'Bonus 01: S',
  grid: 'square',
  tiles: area(13, 15, (x, z) => z <= 2 || (z >= 6 && z <= 8) || z >= 12 || (z < 6 ? x <= 2 : x >= 10)),
  start: { ...top(8, 1), dir: 3 },
  edges: [],
  obstacles: [],
  energy: [top(1, 4), top(6, 7), top(11, 10), top(2, 13)],
  evolution: { timeLimitMs: 12000, target: 4, energyPower: 1, pathPower: 0, pathUnlockPickups: 0 },
};
