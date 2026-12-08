import { type Level } from '../board/board.ts';

export function pickupCells(level: Level) {
  return [
    ...level.energy, ...(level.energyMax ?? []), ...(level.boostPickups ?? []),
    ...(level.shield?.cells ?? []), ...(level.travelPickups ?? []),
    ...(level.dronePickups ?? []), ...(level.bonusLetters ?? []),
  ];
}
