import { tileKey, type Cell, type Level, type Segment, type Tile } from '../board/board.ts';

export function withCampaignDefaults(level: Level): Level {
  return {
    ...level,
    palette: 'classic',
    health: level.health ?? { initial: 5, max: 7, maxLength: 7 },
  };
}

export const top = (x: number, z: number): Cell => ({ x, z, side: 1 });
export const bottom = (x: number, z: number): Cell => ({ x, z, side: -1 });

export function area(width: number, depth: number, includes: (x: number, z: number) => boolean = () => true) {
  const tiles = new Map<string, Tile>();

  for (let z = 0; z < depth; z++) {
    for (let x = 0; x < width; x++) {
      if (includes(x, z)) {
        const tile = { x, z };
        tiles.set(tileKey(tile), tile);
      }
    }
  }

  return tiles;
}

export function hexTiles(centerX: number, centerZ: number, radius: number) {
  const tiles = new Map<string, Tile>();
  for (let z = -radius; z <= radius; z++) {
    for (let x = -radius; x <= radius; x++) {
      if (Math.abs(x + z) <= radius) {
        const tile = { x: centerX + x, z: centerZ + z };
        tiles.set(tileKey(tile), tile);
      }
    }
  }

  return tiles;
}

export function wrapEdges(width: number, depth: number) {
  const edges: NonNullable<Level['edges']>[number][] = [];
  function link(x: number, z: number, dir: number, toX: number, toZ: number) {
    const from: Segment = { x, z, side: 1, dir };
    edges.push({ from, to: { ...from, x: toX, z: toZ } });
  }

  for (let x = 0; x < width; x++) {
    link(x, 0, 0, x, depth - 1);
    link(x, depth - 1, 2, x, 0);
  }
  for (let z = 0; z < depth; z++) {
    link(0, z, 3, width - 1, z);
    link(width - 1, z, 1, 0, z);
  }

  return edges;
}

export function row(x: number, z: number, count: number, side: Cell['side'] = 1): Cell[] {
  return Array.from({ length: count }, (_, i) => ({ x, z: z - i, side }));
}
