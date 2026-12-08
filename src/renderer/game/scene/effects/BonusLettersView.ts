import * as THREE from 'three';
import type { BonusLetter, Grid } from '../../../../game/board/board.ts';
import { position } from '../pose.ts';

type Point = readonly [number, number];
type Letter = BonusLetter['letter'];
const strokes: Record<Letter, readonly (readonly Point[])[]> = {
  S: [[[2, 4], [0, 4], [0, 2], [2, 2], [2, 0], [0, 0]]],
  N: [[[0, 0], [0, 4], [2, 0], [2, 4]]],
  A: [[[0, 0], [1, 4], [2, 0]], [[0.45, 1.8], [1.55, 1.8]]],
  K: [[[0, 0], [0, 4]], [[2, 4], [0, 2], [2, 0]]],
  E: [[[2, 4], [0, 4], [0, 0], [2, 0]], [[0, 2], [1.7, 2]]],
  G: [[[2, 4], [0, 4], [0, 0], [2, 0], [2, 2], [1, 2]]],
};

export class BonusLettersView {
  readonly group = new THREE.Group();
  private readonly bar = new THREE.CapsuleGeometry(0.047, 1, 4, 8);
  private readonly pickups = new Map<BonusLetter, THREE.Group>();

  draw(grid: Grid, letters: readonly BonusLetter[], clock: number) {
    for (const [cell, model] of this.pickups) {
      if (!letters.includes(cell)) {
        model.removeFromParent();
        this.material(model).dispose();
        this.pickups.delete(cell);
      }
    }

    letters.forEach(cell => {
      const model = this.pickups.get(cell) ?? this.create(cell);
      const phase = clock / 700 + ((cell.x * 7 + cell.z * 11) % 17) * 0.16;
      this.material(model).color.setHSL((phase / 3) % 1, 1, 0.62).multiplyScalar(3.1);
      model.position.copy(position(grid, cell, 0.54 + 0.08 * Math.sin(phase * 2)));
      model.rotation.set(0, phase, cell.side === 1 ? 0 : Math.PI);
    });
  }

  dispose() {
    for (const model of this.pickups.values()) {
      this.material(model).dispose();
    }
    this.pickups.clear();
    this.group.clear();
    this.bar.dispose();
  }

  private material(model: THREE.Group): THREE.MeshBasicMaterial {
    return (model.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material;
  }

  private create(cell: BonusLetter) {
    const model = new THREE.Group();
    const material = new THREE.MeshBasicMaterial();
    for (const stroke of strokes[cell.letter]) {
      for (let index = 1; index < stroke.length; index++) {
        const [ax, ay] = stroke[index - 1];
        const [bx, by] = stroke[index];
        const bar = new THREE.Mesh(this.bar, material);
        bar.position.set(((ax + bx) / 2 - 1) * 0.16, ((ay + by) / 2 - 2) * 0.16, 0);
        bar.rotation.z = Math.atan2(ax - bx, by - ay);
        bar.scale.y = Math.hypot(bx - ax, by - ay) * 0.16;
        model.add(bar);
      }
    }
    this.pickups.set(cell, model);
    this.group.add(model);
    return model;
  }
}
