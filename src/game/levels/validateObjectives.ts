import { advance, sameCell, tileKey, type Level } from '../board/board.ts';

export function validateObjectives(level: Level): string[] {
  const errors: string[] = [];
  const routes = level.powerPaths?.routes ?? [];
  const headings = level.grid === 'hex' ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3];
  for (const [index, route] of routes.entries()) {
    const unique = new Set(route.map(cell => `${tileKey(cell)},${cell.side}`));
    const connected = route.slice(1).every((cell, i) => headings.some(dir => {
      const next = advance(level, { ...route[i], dir }, 0);
      return next !== null && sameCell(next, cell);
    }));
    if (route.length < 2 || unique.size !== route.length || !connected) {
      errors.push(`Power Path ${index + 1} needs at least two connected, distinct cells.`);
    }
    if (route.some(cell => level.obstacles.some(wall => sameCell(wall, cell)))) {
      errors.push(`Power Path ${index + 1} crosses a solid wall.`);
    }
  }

  const evolution = level.evolution;
  if (evolution) {
    const { timeLimitMs, target, energyPower, pathPower, pathUnlockPickups } = evolution;
    if (![timeLimitMs, target, energyPower, pathPower, pathUnlockPickups].every(Number.isSafeInteger) ||
      timeLimitMs < 1 || target < 1 || Math.min(energyPower, pathPower, pathUnlockPickups) < 0) {
      errors.push('Evolution requires whole numbers, with a positive time limit and target.');
    } else {
      const availablePaths = pathUnlockPickups <= level.energy.length ? routes.length : 0;
      if (target > level.energy.length * energyPower + availablePaths * pathPower) {
        errors.push('The Evolution target exceeds what the placed Energy and unlocked paths can provide.');
      }
    }
  }

  return errors;
}
