import { MathUtils } from 'three';
import { direction, sameCell, type Grid, type Segment } from '../../../../game/board/board.ts';
import type { Game } from '../../../../game/rules/game.ts';
import { movePose } from '../pose.ts';

export function crossesWrap(grid: Grid, from: Segment, to: Segment) {
  const [dx, dz] = direction(grid, to.dir);
  return from.side === to.side && !sameCell(from, to) && (from.x + dx !== to.x || from.z + dz !== to.z);
}

export function snakeTrail(previous: Game, game: Game, progress: number) {
  const grid = game.level.grid;
  const moving = !sameCell(previous.snake[0], game.snake[0]);
  const path = moving ? [game.snake[0], ...previous.snake] : game.snake;
  const wrapping = moving && crossesWrap(grid, previous.snake[0], game.snake[0]);
  const front = wrapping ? Number(progress < .5) : moving ? 1 - progress : 0;
  const wrapIndex = path.findIndex((segment, i) => i >= front && i + 1 < path.length && crossesWrap(grid, path[i + 1], segment));
  const end = wrapIndex < 0 ? path.length - 1 : wrapIndex;
  const length = Math.min(game.snake.length - 1, end - front);

  function at(offset: number) {
    const index = MathUtils.clamp(front + offset, 0, end);
    if (index === end && wrapIndex >= 0) {
      return movePose(grid, path[end], path[end], 1);
    }
    const near = Math.min(Math.floor(index), path.length - 2);
    return movePose(grid, path[near + 1], path[near], 1 - (index - near));
  }

  function smooth(offset: number) {
    const pose = at(offset);
    const ahead = at(offset - 0.21);
    const behind = at(offset + 0.21);
    const flat = ahead.up.dot(pose.up) > 0.999 && behind.up.dot(pose.up) > 0.999;

    if (flat) {
      const forward = ahead.point.clone().sub(behind.point);
      if (forward.lengthSq() > 0.0001) {
        pose.forward.copy(forward.normalize());
      }
      if (offset >= 0.21 && offset <= length - 0.21) {
        pose.point.lerp(ahead.point.add(behind.point).multiplyScalar(0.5), 0.48);
      }
    }

    return pose;
  }

  return { length, at: smooth };
}

export type Trail = ReturnType<typeof snakeTrail>;
