import * as THREE from 'three';
import type { Cell, Grid } from '../../../../game/board/board.ts';
import { position } from '../pose.ts';

export class ExtraSnakeView {
  readonly group = new THREE.Group();
  private readonly head = new THREE.IcosahedronGeometry(0.16, 1);
  private readonly body = new THREE.SphereGeometry(0.11, 8, 6);
  private readonly material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff694c).multiplyScalar(2.5), wireframe: false });
  private readonly eyeShape = new THREE.SphereGeometry(0.027, 6, 4);
  private readonly eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xfff5ac });

  constructor() {
    const head = new THREE.Mesh(this.head, this.material);
    head.position.set(0, 0, -0.21);
    head.scale.set(1.05, 0.68, 1.15);
    this.group.add(head);

    for (const x of [-0.08, 0.08]) {
      const eye = new THREE.Mesh(this.eyeShape, this.eyeMaterial);
      eye.position.set(x, 0.073, -0.29);
      this.group.add(eye);
    }

    for (let i = 0; i < 5; i++) {
      const segment = new THREE.Mesh(this.body, this.material);
      segment.position.set(Math.sin(i * 0.95) * 0.16, 0, -0.07 + i * 0.12);
      segment.scale.setScalar(1 - i * 0.14);
      this.group.add(segment);
    }
  }

  draw(grid: Grid, cell: Cell | null, clock: number) {
    this.group.visible = cell !== null;
    if (cell) {
      this.group.position.copy(position(grid, cell, 0.48 + 0.06 * Math.sin(clock / 170)));
      this.group.rotation.set(cell.side === 1 ? 0 : Math.PI, clock / 700, 0);
    }
  }

  dispose() {
    this.group.removeFromParent();
    this.head.dispose();
    this.body.dispose();
    this.material.dispose();
    this.eyeShape.dispose();
    this.eyeMaterial.dispose();
  }
}
