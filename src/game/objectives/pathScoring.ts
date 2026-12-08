import type { PathProgress } from './powerPaths.ts';

export function scorePath(
  previous: PathProgress,
  current: PathProgress,
  routeLength: number,
  snakeLength: number,
  multiplier: number,
) {
  if (current.completed > previous.completed) {
    const cellPoints = 5 * Math.min(8, Math.max(1, Math.floor(snakeLength / 2)));
    return { points: routeLength * cellPoints * multiplier, multiplier: Math.min(5, multiplier + 1) };
  }

  const missed = previous.attempt && (current.attempt?.visited ?? 0) <= previous.attempt.visited;
  return { points: 0, multiplier: missed ? 1 : multiplier };
}
