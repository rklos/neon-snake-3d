import { startingSnake, tileKey, type Level } from '../board/board.ts';
import { pickupCells } from '../levels/pickupCells.ts';

export const extraSnakeChance = 0.15;

export function spawnExtraSnake(level: Level, random: () => number) {
  if (random() >= extraSnakeChance) {
    return null;
  }

  const occupied = new Set([
    ...startingSnake(level), ...pickupCells(level), ...level.obstacles, ...(level.pyramids ?? []),
    ...(level.seekers ?? []).flatMap(seeker => seeker.route), ...(level.speedCells ?? []),
    ...(level.powerPaths?.routes.flat() ?? []), ...(level.powerPaths?.crossings ?? []), ...(level.finish?.cells ?? []),
    ...(level.edges ?? []).flatMap(edge => [edge.from, edge.to]),
    ...(level.travelPickups ?? []).flatMap(pickup => pickup.kind === 'hyperspace' ? [pickup.destination] : []),
  ].map(tileKey));
  const free = [...level.tiles.values()].filter(tile => !occupied.has(tileKey(tile)));
  if (!free.length) {
    return null;
  }

  return { ...free[Math.floor(random() * free.length)], side: level.start.side, kind: 'extraSnake' } as const;
}
