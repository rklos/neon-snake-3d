import type { Level } from '../../../board/board.ts';
import { area, top } from '../../levelGeometry.ts';

export const letterN: Level = {
  name: 'Bonus 02: N',
  grid: 'square',
  tiles: area(13, 15, (x, z) => x <= 2 || x >= 10 || Math.abs(x - (1 + z * 10 / 14)) <= 2),
  start: { ...top(1, 10), dir: 0 },
  edges: [],
  obstacles: [],
  energy: [top(1, 2), top(5, 6), top(8, 10), top(11, 12), top(11, 2)],
  evolution: { timeLimitMs: 12000, target: 5, energyPower: 1, pathPower: 0, pathUnlockPickups: 0 },
};
