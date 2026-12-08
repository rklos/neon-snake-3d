import * as THREE from 'three';
import type { Grid, Pickup } from '../../../../game/board/board.ts';
import { position } from '../pose.ts';

function tileShape(sides: number, radius: number, angle: number) {
  return {
    fill: new THREE.CircleGeometry(radius, sides, angle),
    rim: new THREE.RingGeometry(radius - 0.045, radius, sides, 1, angle),
  };
}

function tileLayer(geometry: THREE.BufferGeometry) {
  const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
  return new THREE.Mesh(geometry, material);
}

export class PickupTiles {
  readonly group = new THREE.Group();
  private readonly shapes = { square: tileShape(4, 0.55, Math.PI / 4), hex: tileShape(6, 0.46, 0) };
  private readonly tiles: { fill: ReturnType<typeof tileLayer>; rim: ReturnType<typeof tileLayer> }[] = [];

  draw(index: number, grid: Grid, cell: Pickup | null, color: THREE.Color, clock: number, beat?: number) {
    const shape = this.shapes[grid];
    let tile = this.tiles[index];
    if (!tile) {
      tile = { fill: tileLayer(shape.fill), rim: tileLayer(shape.rim) };
      this.tiles[index] = tile;
      this.group.add(tile.fill, tile.rim);
    }

    tile.fill.visible = tile.rim.visible = cell !== null;
    if (!cell) {
      return;
    }

    const pulse = beat ?? (0.5 + 0.5 * Math.sin(clock / 165 + cell.x * 0.6 + cell.z * 0.3));
    tile.fill.geometry = shape.fill;
    tile.rim.geometry = shape.rim;
    tile.fill.position.copy(position(grid, cell, 0.151));
    tile.rim.position.copy(position(grid, cell, 0.154));
    tile.fill.rotation.x = tile.rim.rotation.x = -cell.side * Math.PI / 2;
    tile.fill.material.color.copy(color).multiplyScalar(0.65);
    tile.rim.material.color.copy(color);
    tile.fill.material.opacity = 0.14 + 0.27 * pulse;
    tile.rim.material.opacity = 0.42 + 0.52 * pulse;
  }

  dispose() {
    for (const shape of Object.values(this.shapes)) {
      shape.fill.dispose();
      shape.rim.dispose();
    }

    for (const tile of this.tiles) {
      tile.fill.material.dispose();
      tile.rim.material.dispose();
    }
  }
}
