import type { Level, Turn } from '../../game/board/board.ts';
import { area, top } from '../../game/levels/levelGeometry.ts';
import { newGame, step } from '../../game/rules/game.ts';

const level: Level = {
  name: 'Menu showcase',
  grid: 'square',
  tiles: area(29, 27),
  start: { ...top(8, 3), dir: 1 },
  edges: [],
  obstacles: [top(12, 6), top(16, 8), top(21, 14), top(6, 15), top(11, 19), top(17, 20)],
  energy: [top(12, 5), top(22, 12), top(8, 19), top(14, 22)],
};

const legs = [[1, 17], [2, 7], [3, 7], [2, 7], [1, 7], [2, 7], [3, 22], [0, 21], [1, 5]] as const;
const interval = 155;

function buildLoop() {
  let game = newGame(level);
  const frames = [game];
  for (const [heading, distance] of legs) {
    for (let index = 0; index < distance; index++) {
      const diff = (heading - game.snake[0].dir + 4) % 4;
      game = step(game, (diff === 3 ? -1 : diff) as Turn);
      frames.push(game);
    }
  }
  return frames;
}

const loop = buildLoop();
export const demoPeriod = (loop.length - 1) * interval;

export function demoFrame(clock: number) {
  const frame = (clock % demoPeriod) / interval;
  const index = Math.floor(frame);
  return { previous: loop[index], current: loop[index + 1], progress: frame - index };
}
