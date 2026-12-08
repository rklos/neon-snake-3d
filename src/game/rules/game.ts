import { advance, sameCell, startingSnake, type BonusLetter, type BoostPickup, type Cell, type EnergyMaxPickup, type Level, type Pickup, type Segment, type TerrainSpeed, type TravelPickup, type Turn } from '../board/board.ts';
import { levels } from '../levels/levels.ts';
import { scorePath } from '../objectives/pathScoring.ts';
import { advancePath, isPathActive, pathBonus, type PathProgress } from '../objectives/powerPaths.ts';

import { advanceSeekers, type Seeker } from './seekers.ts';

export const maxBoost = 12;
const boostRefill = 3;

export type Game = {
  level: Level;
  snake: Segment[];
  energy: Cell[];
  energyMax: readonly EnergyMaxPickup[];
  bonusLetters: readonly BonusLetter[];
  health: number | null;
  pyramids: readonly Cell[];
  shieldPickups: readonly (Cell & { kind: 'shield' })[];
  travelPickups: readonly TravelPickup[];
  storedTravel: readonly TravelPickup[];
  dronePickups: readonly (Cell & { kind: 'drone' })[];
  dronePower: number;
  extraSnake: Cell | null;
  seekers: readonly Seeker[];
  shieldCharges: number;
  shieldTimeMs: number;
  boostPickups: readonly BoostPickup[];
  pickup: Pickup | null;
  score: number;
  pathMultiplier: number;
  boost: number;
  terrainSpeed: { speed: TerrainSpeed; remaining: number } | null;
  status: 'playing' | 'lost' | 'won';
  pathProgress: PathProgress | null;
  evolution: { remaining: number; timeLeftMs: number } | null;
};

export function newGame(level = levels[0]): Game {
  return {
    level,
    snake: startingSnake(level),
    energy: level.energy,
    energyMax: level.energyMax?.map(cell => ({ ...cell, kind: 'energyMax' })) ?? [],
    bonusLetters: level.bonusLetters ?? [],
    health: level.health?.initial ?? null,
    pyramids: level.pyramids ?? [],
    shieldPickups: level.shield?.cells.map(cell => ({ ...cell, kind: 'shield' })) ?? [],
    travelPickups: level.travelPickups ?? [],
    storedTravel: [],
    dronePickups: level.dronePickups?.map(cell => ({ ...cell, kind: 'drone' })) ?? [],
    dronePower: 0,
    extraSnake: null,
    seekers: (level.seekers ?? []).filter(seeker => seeker.route.length > 0).map(seeker => ({ ...seeker, index: 0 })),
    shieldCharges: 0,
    shieldTimeMs: 0,
    boostPickups: level.boostPickups ?? [],
    pickup: null,
    score: 0,
    pathMultiplier: 1,
    boost: maxBoost,
    terrainSpeed: null,
    status: 'playing',
    pathProgress: level.powerPaths ? { completed: 0, attempt: null } : null,
    evolution: level.evolution ? { remaining: level.evolution.target, timeLeftMs: level.evolution.timeLimitMs } : null,
  };
}

export function qualifiesForBonus(game: Game): boolean {
  const letters = game.level.bonusLetters?.map(cell => cell.letter).sort().join('');

  return game.status === 'won' && (game.evolution?.timeLeftMs ?? 0) > 0 &&
    letters === 'AEKNSS' && game.bonusLetters.length === 0;
}

export function activateShield(game: Game): Game {
  if (game.status !== 'playing' || !game.level.shield || !game.shieldCharges || game.shieldTimeMs > 0) {
    return game;
  }

  return { ...game, shieldCharges: game.shieldCharges - 1, shieldTimeMs: game.level.shield.durationMs };
}

export function elapse(game: Game, dt: number): Game {
  if (game.status !== 'playing' || dt <= 0) {
    return game;
  }

  const shieldTimeMs = Math.max(0, game.shieldTimeMs - dt);
  if (!game.evolution) {
    return shieldTimeMs === game.shieldTimeMs ? game : { ...game, shieldTimeMs };
  }

  const timeLeftMs = Math.max(0, game.evolution.timeLeftMs - dt);
  return {
    ...game,
    evolution: { ...game.evolution, timeLeftMs },
    shieldTimeMs,
    pickup: timeLeftMs === 0 ? null : game.pickup,
    status: timeLeftMs === 0 ? 'lost' : 'playing',
  };
}

function advanceObjective(game: Game, head: Cell, energy: Cell[], pickup: Cell | null, snakeLength: number) {
  const { level, evolution } = game;
  const routes = level.powerPaths?.routes;
  const previous = game.pathProgress;
  let pathProgress = previous;
  if (routes && previous && isPathActive({ level, pathProgress: previous, energy })) {
    pathProgress = advancePath(previous, routes[previous.completed], head);
  }

  const cleared = (pathProgress?.completed ?? 0) > (previous?.completed ?? 0);
  if (level.evolution && evolution) {
    const contribution = (pickup ? level.evolution.energyPower : 0) + (cleared ? level.evolution.pathPower : 0);
    const remaining = Math.max(0, evolution.remaining - contribution);
    const route = previous && routes?.[previous.completed];
    const scoring = route && previous && pathProgress
      ? scorePath(previous, pathProgress, route.length, snakeLength, game.pathMultiplier)
      : { points: 0, multiplier: game.pathMultiplier };
    return { pathProgress, evolution: { ...evolution, remaining }, bonus: scoring.points,
      pathMultiplier: scoring.multiplier, won: remaining === 0 };
  }

  return {
    pathProgress,
    evolution,
    bonus: cleared ? pathBonus : 0,
    pathMultiplier: game.pathMultiplier,
    won: level.finish ? level.finish.cells.some(cell => sameCell(cell, head))
      : routes ? pathProgress?.completed === routes.length
        : energy.length === 0,
  };
}

function advanceTerrainSpeed(game: Game, head: Cell): Game['terrainSpeed'] {
  const cell = game.level.speedCells?.find(cell => sameCell(cell, head));
  if (cell) {
    return { speed: cell.speed, remaining: cell.steps };
  }

  const active = game.terrainSpeed;
  if (active && active.remaining > 1) {
    return { ...active, remaining: active.remaining - 1 };
  }

  return null;
}

function collectHealth(game: Game, head: Cell, pickup: Cell | null) {
  const refill = game.energyMax.find(cell => sameCell(cell, head));
  const { health: rules } = game.level;
  let health = game.health;
  if (rules && health !== null) {
    health = refill ? rules.max : Math.min(rules.max, health + Number(pickup !== null));
  }

  const energyMax = refill ? game.energyMax.filter(cell => cell !== refill) : game.energyMax;
  return { refill, energyMax, health };
}

function breakPyramid(game: Game, head: Cell, health: number | null) {
  const { pyramids, shieldTimeMs } = game;
  const wall = pyramids.find(cell => sameCell(cell, head));
  if (!wall) {
    return { pyramids, health };
  }

  return {
    pyramids: pyramids.filter(cell => cell !== wall),
    health: health === null || shieldTimeMs > 0 ? health : Math.max(0, health - 1),
  };
}

export function step(game: Game, turn: Turn = 0, boosting = false): Game {
  if (game.status !== 'playing') {
    return game;
  }

  const head = advance(game.level, game.snake[0], turn);
  if (!head) {
    return { ...game, pickup: null, status: 'lost' };
  }

  const pickup = game.energy.find(cell => sameCell(cell, head)) ?? null;
  const grows = pickup && game.snake.length < (game.level.health?.maxLength ?? Infinity);
  const body = grows ? game.snake : game.snake.slice(0, -1);
  const blocked = game.level.obstacles.some(cell => sameCell(cell, head));

  if (blocked || body.some(cell => sameCell(cell, head))) {
    return { ...game, pickup: null, status: 'lost' };
  }

  const energy = pickup ? game.energy.filter(cell => cell !== pickup) : game.energy;
  const letter = game.bonusLetters.find(cell => sameCell(cell, head));
  const bonusLetters = letter ? game.bonusLetters.filter(cell => cell !== letter) : game.bonusLetters;
  const refill = game.boostPickups.find(cell => sameCell(cell, head));
  const boostPickups = refill ? game.boostPickups.filter(cell => cell !== refill) : game.boostPickups;
  const charge = boosting ? Math.max(0, game.boost - 1) : game.boost;
  const refillAmount = refill ? (refill.kind === 'boostMax' ? maxBoost : 1) : 0;
  const boost = Math.min(maxBoost, charge + (pickup ? boostRefill : 0) + refillAmount);
  const refillScore = refill ? (refill.kind === 'boostMax' ? 200 : 5) : 0;
  const { pathProgress, evolution, bonus, pathMultiplier, won } = advanceObjective(game, head, energy, pickup, body.length + 1);
  const pickupScore = game.level.evolution ? 5 : 100;
  const healthPickup = collectHealth(game, head, pickup);
  const impact = breakPyramid(game, head, healthPickup.health);
  const shield = game.shieldPickups.find(cell => sameCell(cell, head));
  const shieldPickups = shield ? game.shieldPickups.filter(cell => cell !== shield) : game.shieldPickups;
  const travel = game.travelPickups.find(cell => sameCell(cell, head));
  const drone = game.dronePickups.find(cell => sameCell(cell, head));

  const status = impact.health === 0 ? 'lost' : won ? 'won' : 'playing';
  const timeBonus = status === 'won' && evolution ? 5 * Math.floor(evolution.timeLeftMs / 1000) : 0;

  return advanceSeekers({
    ...game,
    snake: [head, ...body],
    pickup: pickup ?? refill ?? healthPickup.refill ?? shield ?? travel ?? drone ?? null,
    dronePickups: drone ? game.dronePickups.filter(cell => cell !== drone) : game.dronePickups,
    dronePower: game.dronePower + Number(Boolean(drone)),
    extraSnake: game.extraSnake && !sameCell(game.extraSnake, head) ? game.extraSnake : null,
    travelPickups: travel ? game.travelPickups.filter(cell => cell !== travel) : game.travelPickups,
    storedTravel: travel ? [...game.storedTravel, travel] : game.storedTravel,
    shieldPickups,
    shieldCharges: game.shieldCharges + Number(Boolean(shield)),
    energy,
    energyMax: healthPickup.energyMax,
    bonusLetters,
    ...impact,
    boostPickups,
    score: game.score + (pickup ? pickupScore : 0) + refillScore + (healthPickup.refill ? 200 : 0) + (shield ? 100 : 0) + (travel ? 100 : 0) + (drone ? 5 : 0) + bonus + timeBonus,
    boost,
    terrainSpeed: advanceTerrainSpeed(game, head),
    status,
    pathProgress,
    pathMultiplier,
    evolution,
  });
}
