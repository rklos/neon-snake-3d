import { direction, sameCell, tileKey, type Segment, type TravelPickup } from '../board/board.ts';
import type { Game } from './game.ts';

export function useTravelItem(game: Game): Game {
  const item: TravelPickup | undefined = game.storedTravel[0];
  if (!item || game.status !== 'playing') {
    return game;
  }

  let snake: Segment[];
  if (item.kind === 'tunnel') {
    snake = game.snake.map(segment => ({ ...segment, side: segment.side === 1 ? -1 : 1 }));
  } else {
    const { destination } = item;
    const [dx, dz] = direction(game.level.grid, destination.dir);
    snake = game.snake.map((_, i) => ({ ...destination, x: destination.x - dx * i, z: destination.z - dz * i }));
  }

  const blocked = [...game.level.obstacles, ...game.pyramids];
  if (snake.some(segment => !game.level.tiles.has(tileKey(segment)) || blocked.some(cell => sameCell(cell, segment)))) {
    return game;
  }

  return {
    ...game,
    snake,
    storedTravel: game.storedTravel.slice(1),
    pathProgress: game.pathProgress && { ...game.pathProgress, attempt: null },
    pickup: null,
  };
}
