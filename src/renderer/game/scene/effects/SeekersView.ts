import * as THREE from 'three';
import type { Game } from '../../../../game/rules/game.ts';
import { position } from '../pose.ts';

export class SeekersView {
  readonly group = new THREE.Group();
  private readonly shape = new THREE.OctahedronGeometry(0.35);
  private readonly colors = {
    red: new THREE.MeshBasicMaterial({ color: 0xff4a61 }),
    green: new THREE.MeshBasicMaterial({ color: 0x7ffc47 }),
  };

  draw(previous: Game, game: Game, progress: number, clock: number) {
    while (this.group.children.length < game.seekers.length) {
      this.group.add(new THREE.Mesh(this.shape, this.colors.red));
    }

    this.group.children.forEach((child, i) => {
      const model = child as THREE.Mesh;
      const seeker = game.seekers[i];
      model.visible = Boolean(seeker);
      if (!seeker) {
        return;
      }

      const from = previous.seekers.find(item => item.route === seeker.route) ?? seeker;
      const height = 0.62 + 0.08 * Math.sin(clock / 150);
      model.material = this.colors[seeker.kind];
      model.position.copy(position(game.level.grid, from.route[from.index], height))
        .lerp(position(game.level.grid, seeker.route[seeker.index], height), progress);
      model.rotation.set(0.35, clock / 225, 0.35);
    });
  }

  dispose() {
    this.group.removeFromParent();
    this.group.clear();
    this.shape.dispose();
    this.colors.red.dispose();
    this.colors.green.dispose();
  }
}
