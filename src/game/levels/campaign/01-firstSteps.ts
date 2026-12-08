import { type Level } from '../../board/board.ts';
import { area, top, wrapEdges } from '../levelGeometry.ts';

export const firstSteps: Level = {
  name: '01 First Steps',
  grid: 'square',
  tiles: area(13, 14),
  start: { ...top(6, 8), dir: 0 },
  edges: wrapEdges(13, 14),
  obstacles: [top(3, 5), top(10, 9)],
  energy: [top(6, 6), top(6, 3), top(8, 3), top(10, 3), top(1, 10)],
  bonusLetters: [{ ...top(5, 7), letter: 'N' }],
  evolution: { timeLimitMs: 35_000, target: 4, energyPower: 1, pathPower: 0, pathUnlockPickups: 0 },
};
