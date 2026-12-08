import * as THREE from 'three';
import type { Cell, Grid } from '../../../../game/board/board.ts';
import type { Game } from '../../../../game/rules/game.ts';
import { isPathActive, type PathProgress } from '../../../../game/objectives/powerPaths.ts';
import { heading, position } from '../pose.ts';

const sweepTime = 680;
const idle = 0x8eabff;
const lit = 0xaaffff;

export class PowerPathView {
  readonly group = new THREE.Group();
  private readonly tile = new THREE.RingGeometry(0.24, 0.34, 4, 1, Math.PI / 4);
  private readonly endpoint = new THREE.RingGeometry(0.26, 0.41, 4);
  private readonly arrow = new THREE.CircleGeometry(0.32, 3, Math.PI / 2);
  private paths: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[][] = [];
  private crossings: { marker: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; afterRoute: number; side: Cell['side'] }[] = [];
  private level?: Game['level'];
  private completed = 0;
  private sweep = sweepTime;

  draw(game: Game, dt: number, clock: number, preview: boolean) {
    if (this.level !== game.level) {
      this.setLevel(game.level);
    }

    const state = game.pathProgress;
    if (!state) {
      return;
    }

    if (state.completed > this.completed) {
      this.sweep = 0;
    }

    this.completed = state.completed;
    const available = isPathActive(game);
    for (const [index, path] of this.paths.entries()) {
      const active = available && index === state.completed;
      const sweeping = index === state.completed - 1 && this.sweep < sweepTime;
      const previewCell = preview ? Math.floor(clock / 180) % (path.length + 3) : -1;
      const pulse = sweeping ? this.sweep / sweepTime : null;
      drawRoute(path, active, state.attempt, previewCell, pulse);
    }

    for (const { marker, afterRoute, side } of this.crossings) {
      marker.visible = state.completed === afterRoute && game.snake[0].side === side;
      marker.material.color.set(lit).multiplyScalar(0.82 + 0.35 * Math.sin(clock / 190));
    }

    this.sweep += dt;
  }

  reset() {
    this.completed = 0;
    this.sweep = sweepTime;
  }

  dispose() {
    this.clear();
    this.tile.dispose();
    this.endpoint.dispose();
    this.arrow.dispose();
  }

  private setLevel(level: Game['level']) {
    this.clear();
    this.reset();
    this.level = level;
    if (!level.powerPaths) {
      return;
    }

    const { routes, crossings = [] } = level.powerPaths;
    this.paths = routes.map(route => route.map((cell, index) => {
      const end = index === 0 || index === route.length - 1;
      return this.marker(level.grid, cell, end ? this.endpoint : this.tile);
    }));
    this.crossings = crossings.map(cell => {
      const marker = this.marker(level.grid, cell, this.arrow);
      const forward = heading(level.grid, cell.dir);
      const angle = Math.atan2(forward.x, -forward.z);
      marker.rotateZ(cell.side === 1 ? -angle : angle - Math.PI);
      marker.position.addScaledVector(forward, 0.23);
      return { marker, afterRoute: cell.afterRoute, side: cell.side };
    });
  }

  private marker(grid: Grid, cell: Cell, geometry: THREE.BufferGeometry) {
    const marker = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: idle }));
    marker.position.copy(position(grid, cell, 0.15));
    marker.rotation.x = -cell.side * Math.PI / 2;
    this.group.add(marker);
    return marker;
  }

  private clear() {
    for (const path of this.paths) {
      for (const marker of path) {
        marker.material.dispose();
      }
    }

    for (const { marker } of this.crossings) {
      marker.material.dispose();
    }
    this.group.clear();
    this.paths = [];
    this.crossings = [];
  }
}

function drawRoute(
  path: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[],
  active: boolean,
  attempt: PathProgress['attempt'],
  previewCell: number,
  pulse: number | null,
) {
  for (const [index, marker] of path.entries()) {
    marker.visible = active || pulse !== null;
    if (pulse !== null) {
      marker.material.color.set(lit).multiplyScalar(sweepBrightness(pulse, index / path.length));
    } else if (active) {
      const offset = attempt?.direction === -1 ? path.length - 1 - index : index;
      const visited = offset < (attempt?.visited ?? 0);
      marker.material.color.set(visited || index === previewCell ? lit : idle);
    }
  }
}

function sweepBrightness(time: number, offset: number) {
  const peak = offset * 0.65;
  return Math.max(0, 1 - time) * (0.32 + Math.max(0, 1 - Math.abs(time - peak) * 5) * 2.3);
}
