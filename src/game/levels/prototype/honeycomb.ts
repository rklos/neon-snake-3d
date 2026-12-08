import type { Level } from '../../board/board.ts';
import { area, row } from '../levelGeometry.ts';

export const honeycomb: Level = {
  name: 'Honeycomb',
  grid: 'hex',
  tiles: area(25, 27, (x, z) => {
    const rim = x + z > 10 && x + z < 39;
    const cutout = x >= 10 && x <= 12 && z >= 8 && z <= 11;
    return rim && !cutout;
  }),
  start: { x: 11, z: 21, dir: 0, side: 1 },
  energy: [
    ...row(11, 18, 6), ...row(15, 17, 4), ...row(11, 14, 3, -1), ...row(17, 17, 4, -1),
  ],
  obstacles: [{ x: 9, z: 15, side: 1 }, { x: 14, z: 12, side: 1 }, { x: 16, z: 16, side: -1 }],
};
