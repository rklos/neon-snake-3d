import type { Level } from '../../board/board.ts';
import { area, row } from '../levelGeometry.ts';

const circuitPaths: Level['powerPaths'] = {
  routes: [
    [...row(11, 21, 5), { x: 12, z: 17, side: 1 }],
    [...row(12, 14, 4, -1).reverse(), { x: 11, z: 14, side: -1 }],
  ],
  crossings: [{ x: 12, z: 10, side: 1, dir: 0, afterRoute: 1 }],
};

export const circuit: Level = {
  name: 'Circuit',
  grid: 'square',
  tiles: area(23, 30, (x, z) => {
    const wings = (x > 3 || z < 9 || z > 18) && (x < 19 || z > 9);
    const cutout = x >= 10 && x <= 12 && z >= 5 && z <= 9;
    return wings && !cutout;
  }),
  start: { x: 11, z: 23, dir: 0, side: 1 },
  energy: [
    ...row(10, 19, 5), ...row(8, 12, 4), ...row(11, 12, 3, -1), ...row(15, 23, 5, -1),
  ],
  obstacles: [
    { x: 9, z: 15, side: 1 }, { x: 9, z: 14, side: 1 },
    { x: 14, z: 14, side: 1 }, { x: 15, z: 14, side: 1 },
    { x: 13, z: 21, side: -1 }, { x: 13, z: 20, side: -1 },
  ],
  powerPaths: circuitPaths,
};
