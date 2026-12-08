import type { Level } from '../../board/board.ts';
import { area, top } from '../levelGeometry.ts';

export const tempoBypass: Level = {
  name: '31 Tempo Bypass',
  grid: 'square',
  tiles: area(19, 16, (x, z) => !(x >= 7 && x <= 8 && z >= 8 && z <= 11)),
  start: { ...top(6, 10), dir: 0 },
  edges: [],
  obstacles: [top(7, 6), top(9, 6), top(11, 3), top(14, 3), top(12, 5), top(14, 5), top(15, 11), top(10, 12), top(3, 10), top(5, 6)],
  energy: [top(6, 7)],
  speedCells: [{ ...top(13, 3), speed: 'fast', steps: 7 }],
  powerPaths: { routes: [
    [top(7, 7), top(8, 7), top(9, 7), top(10, 7), top(10, 6), top(10, 5), top(10, 4), top(11, 4), top(12, 4)],
    [top(13, 4), top(13, 5), top(13, 6), top(13, 7), top(13, 8), top(13, 9), top(14, 9), top(15, 9), top(16, 9)],
    [top(16, 10), top(16, 11), top(16, 12), top(16, 13), top(15, 13), top(14, 13), top(13, 13), top(12, 13), top(11, 13), top(10, 13), top(9, 13)],
    [top(8, 13), top(7, 13), top(6, 13), top(5, 13), top(4, 13), top(4, 12), top(4, 11), top(4, 10), top(4, 9)],
    [top(4, 8), top(4, 7), top(4, 6), top(4, 5), top(4, 4), top(3, 4), top(2, 4), top(1, 4), top(1, 3), top(1, 2), top(1, 1)],
    [top(2, 1), top(3, 1), top(4, 1), top(5, 1), top(6, 1), top(7, 1), top(8, 1), top(9, 1), top(9, 2), top(9, 3), top(9, 4)],
  ] },
  evolution: { timeLimitMs: 24_000, target: 31, energyPower: 1, pathPower: 5, pathUnlockPickups: 1 },
};
