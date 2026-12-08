export type Side = 1 | -1;
export type Turn = -2 | -1 | 0 | 1 | 2;
export type Tile = { x: number; z: number };
export type Cell = Tile & { side: Side };
export type Segment = Cell & { dir: number };
export type Grid = 'square' | 'hex';
export type BoostPickup = Cell & { kind: 'boost' | 'boostMax' };
export type EnergyMaxPickup = Cell & { kind: 'energyMax' };
export type TravelPickup = Cell & ({ kind: 'tunnel' } | { kind: 'hyperspace'; destination: Segment });
export type Pickup = Cell & { kind?: BoostPickup['kind'] | EnergyMaxPickup['kind'] | TravelPickup['kind'] | 'shield' | 'drone' };
export type TerrainSpeed = 'fast' | 'slow';
export type BonusLetter = Cell & { letter: 'S' | 'N' | 'A' | 'K' | 'E' | 'G' };

export type SeekerPatrol = { kind: 'red' | 'green'; route: readonly Cell[] };

export type Level = {
  name: string;
  grid: Grid;
  palette?: 'classic';
  tiles: ReadonlyMap<string, Tile>;
  obstacles: Cell[];
  pyramids?: readonly Cell[];
  shield?: { cells: readonly Cell[]; durationMs: number };
  travelPickups?: readonly TravelPickup[];
  dronePickups?: readonly Cell[];
  seekers?: readonly SeekerPatrol[];
  energy: Cell[];
  energyMax?: readonly Cell[];
  bonusLetters?: readonly BonusLetter[];
  health?: { initial: number; max: number; maxLength: number };
  boostPickups?: readonly BoostPickup[];
  speedCells?: readonly (Cell & { speed: TerrainSpeed; steps: number })[];
  start: Segment;
  edges?: readonly { from: Segment; to: Segment }[];
  powerPaths?: { routes: readonly (readonly Cell[])[]; crossings?: readonly (Segment & { afterRoute: number })[] };
  evolution?: {
    timeLimitMs: number;
    target: number;
    energyPower: number;
    pathPower: number;
    pathUnlockPickups: number;
  };
  finish?: { cells: readonly Cell[]; detour: readonly Segment[]; shortcut: readonly Segment[] };
};

const directions = {
  square: [[0, -1], [1, 0], [0, 1], [-1, 0]],
  hex: [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0]],
} as const;

export const tileKey = ({ x, z }: Tile) => `${x},${z}`;
export const sameCell = (a: Cell, b: Cell) => a.x === b.x && a.z === b.z && a.side === b.side;
export const direction = (grid: Grid, dir: number) => directions[grid][dir];

export function startingSnake(level: Pick<Level, 'grid' | 'start'>): Segment[] {
  const [dx, dz] = direction(level.grid, level.start.dir);
  return Array.from({ length: 5 }, (_, i) => ({
    ...level.start,
    x: level.start.x - dx * i,
    z: level.start.z - dz * i,
  }));
}

export function advance(level: Level, cell: Segment, turn: Turn): Segment | null {
  const count = directions[level.grid].length;
  const steering = level.grid === 'square' && Math.abs(turn) === 2 ? 0 : turn;
  const dir = (cell.dir + steering * cell.side + count) % count;
  const [dx, dz] = direction(level.grid, dir);
  const next = { x: cell.x + dx, z: cell.z + dz, side: cell.side, dir };

  if (level.tiles.has(tileKey(next))) {
    return next;
  }

  if (level.edges) {
    const edge = level.edges.find(({ from }) => sameCell(from, cell) && from.dir === dir);
    if (!edge || !level.tiles.has(tileKey(edge.to))) {
      return null;
    }

    return { ...edge.to };
  }

  return {
    x: cell.x,
    z: cell.z,
    side: cell.side === 1 ? -1 : 1,
    dir: (dir + count / 2) % count,
  };
}
