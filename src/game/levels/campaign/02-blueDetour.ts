import { type Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const blueDetour: Level = {
  name: '02 Blue Detour',
  grid: 'square',
  tiles: area(13, 14),
  start: { ...top(6, 8), dir: 0 },
  edges: [],
  obstacles: [top(6, 3), top(7, 6), top(8, 6), top(4, 4), top(4, 5)],
  energy: [top(6, 5), top(9, 8), top(2, 2)],
  bonusLetters: [{ ...top(5, 7), letter: 'G' }],
  powerPaths: { routes: [[
    top(7, 5), top(8, 5), top(9, 5), top(9, 4), top(9, 3), top(8, 3),
    top(8, 2), top(8, 1), top(9, 1), top(10, 1), top(10, 2), top(10, 3),
  ]] },
  evolution: { timeLimitMs: 30_000, target: 5, energyPower: 1, pathPower: 4, pathUnlockPickups: 1 },
};
