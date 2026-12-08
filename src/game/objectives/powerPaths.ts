import { sameCell, type Cell } from '../board/board.ts';
import type { Game } from '../rules/game.ts';

export const pathBonus = 500;

type Attempt = { direction: 1 | -1; visited: number };

export type PathProgress = {
  completed: number;
  attempt: Attempt | null;
};

export function isPathActive({ level, energy, pathProgress }: Pick<Game, 'level' | 'energy' | 'pathProgress'>) {
  const routes = level.powerPaths?.routes;
  const required = level.evolution?.pathUnlockPickups ?? 0;

  return !!routes && !!pathProgress && pathProgress.completed < routes.length
    && level.energy.length - energy.length >= required;
}

function entry(route: readonly Cell[], head: Cell): Attempt | null {
  if (sameCell(head, route[0])) {
    return { direction: 1, visited: 1 };
  }

  if (sameCell(head, route[route.length - 1])) {
    return { direction: -1, visited: 1 };
  }

  return null;
}

export function advancePath(progress: PathProgress, route: readonly Cell[], head: Cell): PathProgress {
  const { completed, attempt } = progress;
  if (!attempt) {
    return { completed, attempt: entry(route, head) };
  }

  const next = attempt.direction === 1 ? attempt.visited : route.length - 1 - attempt.visited;
  if (!sameCell(head, route[next])) {
    return { completed, attempt: entry(route, head) };
  }

  const visited = attempt.visited + 1;
  if (visited === route.length) {
    return { completed: completed + 1, attempt: null };
  }

  return { completed, attempt: { direction: attempt.direction, visited } };
}
