import { type Level } from '../../board/board.ts';
import { area, bottom, top } from '../levelGeometry.ts';

export const underpass: Level = {
  name: '04 Underpass',
  grid: 'square',
  tiles: area(13, 14, (x, z) => x !== 10 || z !== 2),
  start: { ...top(6, 8), dir: 0 },
  edges: [{ from: { ...top(10, 3), dir: 0 }, to: { ...bottom(10, 3), dir: 2 } }],
  obstacles: [top(7, 6), top(10, 6), top(11, 3), bottom(9, 5), bottom(7, 5), bottom(9, 4)],
  energy: [top(6, 5), top(2, 2), top(11, 9)],
  travelPickups: [{ ...top(7, 7), kind: 'tunnel' }, { ...bottom(7, 7), kind: 'tunnel' }],
  bonusLetters: [{ ...top(5, 7), letter: 'G' }],
  powerPaths: {
    crossings: [{ ...top(10, 3), dir: 0, afterRoute: 1 }],
    routes: [
      [top(7, 5), top(8, 5), top(9, 5), top(10, 5), top(10, 4), top(10, 3)],
      [
        bottom(10, 4), bottom(10, 5), bottom(10, 6), bottom(9, 6), bottom(8, 6),
        bottom(8, 5), bottom(8, 4), bottom(7, 4),
      ],
    ],
  },
  evolution: { timeLimitMs: 28_000, target: 11, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
