import { Vector3 } from 'three';
import { direction, type Cell, type Grid, type Segment } from '../../../game/board/board.ts';

const height = 0.26;

function horizontal(grid: Grid, x: number, z: number) {
  if (grid === 'hex') {
    return new Vector3(x * Math.sqrt(3) / 2, 0, z + x / 2);
  }

  return new Vector3(x, 0, z);
}

export function position(grid: Grid, cell: Cell, y = height) {
  const point = horizontal(grid, cell.x, cell.z);
  point.y = y * cell.side;
  return point;
}

export function heading(grid: Grid, dir: number) {
  const [x, z] = direction(grid, dir);
  return horizontal(grid, x, z).normalize();
}

export function movePose(grid: Grid, from: Segment, to: Segment, t: number) {
  const point = position(grid, from);
  const up = new Vector3(0, from.side, 0);
  const forward = heading(grid, to.dir);

  if (from.side === to.side) {
    point.lerp(position(grid, to), t);
    return { point, up, forward };
  }

  const angle = Math.PI * t;
  const outward = forward.clone().negate();

  point.y = from.side * height * Math.cos(angle);
  point.addScaledVector(outward, 0.75 * Math.sin(angle));
  forward.copy(outward).multiplyScalar(Math.cos(angle)).addScaledVector(up, -Math.sin(angle));
  up.multiplyScalar(Math.cos(angle)).addScaledVector(outward, Math.sin(angle));

  return { point, up, forward };
}

export type Pose = ReturnType<typeof movePose>;
