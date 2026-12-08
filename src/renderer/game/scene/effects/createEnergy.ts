import * as THREE from 'three';
import type { Grid, Pickup } from '../../../../game/board/board.ts';
import { position } from '../pose.ts';
import { PickupTiles } from './PickupTiles.ts';

const duration = 560;
const pieces = 13;

export function createEnergy() {
  const group = new THREE.Group();
  const shape = new THREE.TetrahedronGeometry(0.26);
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x52ed29).multiplyScalar(3.2) });
  const boostGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc24a).multiplyScalar(3.2) });
  const pellets = new THREE.Group();
  const particles = new THREE.Group();
  const tiles = new PickupTiles();
  group.add(pellets, particles, tiles.group);
  const maxGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x71ff58).multiplyScalar(3.2) });
  const shieldGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xab73ff).multiplyScalar(3.2) });
  const travelGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff83bc).multiplyScalar(3.2) });
  let burstPickup: Pickup | null = null;

  function materialFor(pickup: Pickup) {
    if (pickup.kind === 'energyMax') {
      return maxGlow;
    }

    if (pickup.kind === 'shield') {
      return shieldGlow;
    }

    if (pickup.kind === 'tunnel' || pickup.kind === 'hyperspace') {
      return travelGlow;
    }

    return pickup.kind ? boostGlow : glow;
  }

  function draw(grid: Grid, energy: readonly Pickup[], pickup: Pickup | null, progress: number, clock: number, beat?: number) {
    const approaching = pickup !== null && progress < 0.72;
    const count = energy.length + Number(approaching);
    while (pellets.children.length < count) {
      pellets.add(new THREE.Mesh(shape, glow));
    }

    (pellets.children as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[]).forEach((pellet, i) => {
      const cell = energy[i] ?? (approaching && i === energy.length ? pickup : null);
      const material = cell ? materialFor(cell) : glow;
      tiles.draw(i, grid, cell, material.color, clock, beat);
      pellet.visible = Boolean(cell);
      if (cell) {
        pellet.material = material;
        pellet.scale.setScalar(cell.kind === 'boostMax' || cell.kind === 'energyMax' ? 1.4 : 1);
        const bob = Math.sin(clock / 165 + i * 0.6);
        pellet.position.copy(position(grid, cell, 0.39 + 0.07 * bob));
        pellet.rotation.set(clock / 470, clock / 290 + i, 0.42);
      }
    });

    if (pickup && !approaching && burstPickup !== pickup) {
      burstPickup = pickup;
      const origin = position(grid, pickup, 0.4);
      const burst = new THREE.Group();
      burst.position.copy(origin);
      burst.userData = { clock, side: pickup.side };
      particles.add(burst);

      for (let i = 0; i < pieces; i++) {
        burst.add(new THREE.Mesh(shape, materialFor(pickup)));
      }
    }

    for (const burst of [...particles.children]) {
      const t = (clock - burst.userData.clock) / duration;
      if (t >= 1) {
        burst.removeFromParent();
        continue;
      }

      burst.children.forEach((shard, i) => {
        const angle = i * 2.4;
        const reach = 1.65 * t * (0.5 + (i % 7) / 10);
        shard.position.set(Math.cos(angle) * reach, burst.userData.side * t * (0.4 + (i % 5) * 0.22), Math.sin(angle) * reach);
        shard.rotation.set(i + t * 9, t * 6, i);
        shard.scale.setScalar((1 - t) * (i === 0 ? 1.75 : 0.62) * (1 + (beat ?? 0) * 0.24));
      });
    }
  }

  function reset() {
    burstPickup = null;
    particles.clear();
  }

  function dispose() {
    shape.dispose();
    glow.dispose();
    boostGlow.dispose();
    maxGlow.dispose();
    shieldGlow.dispose();
    travelGlow.dispose();
    tiles.dispose();
  }

  return { group, draw, reset, dispose };
}
