import * as THREE from 'three';
import type { Game } from '../../../../game/rules/game.ts';
import { position } from '../pose.ts';

export class TimeoutBurstView {
  readonly group = new THREE.Group();
  private readonly shape = new THREE.TetrahedronGeometry(0.13);
  private readonly material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff5436).multiplyScalar(3) });

  constructor() {
    for (let i = 0; i < 32; i++) {
      this.group.add(new THREE.Mesh(this.shape, this.material));
    }
  }

  draw(game: Game, progress: number | null) {
    this.group.visible = progress !== null;
    if (progress === null) {
      return;
    }

    this.group.children.forEach((shard, i) => {
      const cell = game.snake[Math.floor(i * game.snake.length / this.group.children.length)];
      const angle = i * 2.4;
      const reach = progress * (0.8 + (i % 7) * 0.24);
      shard.position.copy(position(game.level.grid, cell));
      shard.position.x += Math.cos(angle) * reach;
      shard.position.z += Math.sin(angle) * reach;
      shard.position.y += cell.side * (0.4 + (i % 5) * 0.23) * Math.sin(progress * Math.PI);
      shard.rotation.set(i, progress * 7, angle);
      shard.scale.setScalar(1 - progress);
    });
  }

  dispose() {
    this.group.removeFromParent();
    this.shape.dispose();
    this.material.dispose();
  }
}
