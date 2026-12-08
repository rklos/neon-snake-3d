import { startingSnake, tileKey, type Level, type Tile } from '../board/board.ts';
import { pickupCells } from './pickupCells.ts';
import { validateObjectives } from './validateObjectives.ts';

export type LevelDraft = Omit<Level, 'tiles'> & { tiles: Map<string, Tile> };

export function copyLevel(level: Level): LevelDraft {
  return structuredClone({ ...level, tiles: new Map(level.tiles) });
}

export function toggleDraftTile(draft: LevelDraft, tile: Tile) {
  const key = tileKey(tile);
  if (draft.tiles.delete(key)) {
    if (draft.edges) {
      draft.edges = draft.edges.filter(({ from, to }) => tileKey(from) !== key && tileKey(to) !== key);
    }
  } else {
    draft.tiles.set(key, tile);
  }
}

export function validateGeometry(level: Level): string[] {
  const errors: string[] = [];
  const { grid, start, tiles, obstacles, pyramids, powerPaths, finish } = level;

  if (!tiles.size) {
    errors.push('Add at least one tile.');
  }

  for (const [key, tile] of tiles) {
    if (!Number.isSafeInteger(tile.x) || !Number.isSafeInteger(tile.z) || key !== tileKey(tile)) {
      errors.push('Tile coordinates must be whole numbers and match their keys.');
      break;
    }
  }

  const validFacing = Number.isInteger(start.dir) && start.dir >= 0 && start.dir < (grid === 'hex' ? 6 : 4);
  if (!validFacing || (start.side !== 1 && start.side !== -1)) {
    errors.push('Choose a valid starting face and direction.');
  } else {
    const blocked = new Set([...obstacles, ...(pyramids ?? [])]
      .filter(cell => cell.side === start.side).map(tileKey));
    if (startingSnake(level).some(segment => !tiles.has(tileKey(segment)) || blocked.has(tileKey(segment)))) {
      errors.push('The starting snake needs five clear tiles in a row.');
    }
  }

  const placed = [
    ...obstacles, ...(pyramids ?? []), ...level.energy, ...(level.energyMax ?? []), ...(level.bonusLetters ?? []),
    ...(level.shield?.cells ?? []), ...(level.boostPickups ?? []), ...(level.speedCells ?? []),
    ...(level.travelPickups ?? []).flatMap<Tile>(pickup => pickup.kind === 'hyperspace' ? [pickup, pickup.destination] : [pickup]),
    ...(level.dronePickups ?? []), ...(level.seekers ?? []).flatMap(seeker => seeker.route),
    ...(level.edges ?? []).flatMap(edge => [edge.from, edge.to]),
    ...(powerPaths?.routes.flat() ?? []), ...(powerPaths?.crossings ?? []),
    ...(finish?.cells ?? []), ...(finish?.detour ?? []), ...(finish?.shortcut ?? []),
  ];
  if (placed.some(cell => !tiles.has(tileKey(cell)))) {
    errors.push('All placed objects and route markers must be on tiles.');
  }

  const pickupKeys = pickupCells(level).map(cell => `${tileKey(cell)},${cell.side}`);
  if (new Set(pickupKeys).size !== pickupKeys.length) {
    errors.push('Place at most one pickup per tile face.');
  }

  return [...errors, ...validateObjectives(level)];
}
