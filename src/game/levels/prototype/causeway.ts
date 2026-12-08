import type { Level } from '../../board/board.ts';
import { area, row } from '../levelGeometry.ts';

const causewayFinish: Level['finish'] = {
  cells: [23, 24, 25].map(x => ({ x, z: 12, side: 1 })),
  detour: [
    { x: 13, z: 20, side: 1, dir: 0 }, { x: 13, z: 16, side: 1, dir: 0 },
    { x: 13, z: 12, side: 1, dir: 0 }, { x: 13, z: 8, side: 1, dir: 1 },
    { x: 18, z: 8, side: 1, dir: 1 }, { x: 24, z: 8, side: 1, dir: 2 },
  ],
  shortcut: [
    { x: 14, z: 17, side: 1, dir: 1 }, { x: 17, z: 17, side: 1, dir: 1 },
    { x: 24, z: 17, side: 1, dir: 0 }, { x: 24, z: 15, side: 1, dir: 0 },
  ],
};

export const causeway: Level = {
  name: 'Causeway',
  grid: 'square',
  tiles: area(28, 33, (x, z) => {
    const spine = x >= 12 && x <= 15;
    const approach = x < 12 && z >= 20 && z <= 23;
    const detour = z >= 5 && z <= 8;
    const bridge = x >= 16 && x <= 21 && z === 17;
    const farBank = x >= 22 && z >= 5 && z < 24;
    return spine || approach || detour || bridge || farBank;
  }),
  start: { x: 13, z: 28, dir: 0, side: 1 },
  energy: [
    ...row(13, 25, 3),
    { x: 19, z: 17, side: 1 }, { x: 21, z: 17, side: 1 }, { x: 24, z: 17, side: 1 },
  ],
  obstacles: [{ x: 15, z: 18, side: 1 }, { x: 23, z: 16, side: 1 }],
  finish: causewayFinish,
};
