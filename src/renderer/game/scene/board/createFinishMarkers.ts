import * as THREE from 'three';
import type { Level } from '../../../../game/board/board.ts';
import { position } from '../pose.ts';

export function createFinishMarkers(grid: Level['grid'], finish: NonNullable<Level['finish']>) {
  const group = new THREE.Group();
  const arrow = new THREE.Shape();
  arrow.moveTo(-0.3, -0.07);
  arrow.lineTo(0, 0.26);
  arrow.lineTo(0.3, -0.07);
  arrow.lineTo(0.2, -0.19);
  arrow.lineTo(0, 0.03);
  arrow.lineTo(-0.2, -0.19);
  arrow.closePath();

  const chevron = new THREE.ShapeGeometry(arrow).rotateX(-Math.PI / 2);
  const routes = [
    { signs: finish.detour, color: 0x8eabff },
    { signs: finish.shortcut, color: 0xffc15e },
  ];

  for (const { signs, color } of routes) {
    const material = new THREE.MeshBasicMaterial({ color });
    for (const sign of signs) {
      const marker = new THREE.Mesh(chevron, material);
      marker.position.copy(position(grid, sign, 0.15));
      marker.rotation.y = -sign.dir * Math.PI / 2;
      group.add(marker);
    }
  }

  const check = new THREE.PlaneGeometry(0.21, 0.21).rotateX(-Math.PI / 2);
  const light = new THREE.MeshBasicMaterial({ color: 0xe9f9ff });
  const dark = new THREE.MeshBasicMaterial({ color: 0x071523 });
  for (const cell of finish.cells) {
    const center = position(grid, cell, 0.15);
    for (let i = 0; i < 8; i++) {
      const column = i % 4;
      const row = Math.floor(i / 4);
      const square = new THREE.Mesh(check, (column + row) % 2 === 0 ? light : dark);
      square.position.set(center.x + (column - 1.5) * 0.21, center.y, center.z + (row - 0.5) * 0.21);
      group.add(square);
    }
  }

  return group;
}
