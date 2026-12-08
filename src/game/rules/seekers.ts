import { direction, sameCell, type Cell, type SeekerPatrol } from '../board/board.ts';
import type { Game } from './game.ts';

export type Seeker = SeekerPatrol & { index: number };

function withinReach(game: Game, cell: Cell) {
  const head = game.snake[0];
  if (head.side !== cell.side) {
    return false;
  }

  const directions = game.level.grid === 'hex' ? 6 : 4;
  for (let dir = 0; dir < directions; dir++) {
    const [dx, dz] = direction(game.level.grid, dir);
    if (head.x + dx === cell.x && head.z + dz === cell.z) {
      return true;
    }
  }

  return sameCell(head, cell);
}

export function advanceSeekers(game: Game): Game {
  if (!game.seekers.length || game.status !== 'playing') {
    return game;
  }

  let { energyMax, boostPickups, dronePower, health } = game;
  const seekers: Seeker[] = [];
  for (const seeker of game.seekers) {
    const index = (seeker.index + 1) % seeker.route.length;
    const cell = seeker.route[index];
    if (dronePower && withinReach(game, cell)) {
      dronePower--;
      continue;
    }

    seekers.push({ ...seeker, index });
    if (seeker.kind === 'red') {
      energyMax = energyMax.filter(pickup => !sameCell(pickup, cell));
      boostPickups = boostPickups.filter(pickup => !sameCell(pickup, cell));
    } else if (!game.shieldTimeMs && health !== null && sameCell(game.snake[0], cell)) {
      health = Math.max(0, health - 1);
    }
  }

  return { ...game, seekers, energyMax, boostPickups, dronePower, health, status: health === 0 ? 'lost' : game.status };
}
