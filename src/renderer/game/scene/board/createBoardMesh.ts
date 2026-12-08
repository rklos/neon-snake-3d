import * as THREE from 'three';
import type { Level } from '../../../../game/board/board.ts';
import { position } from '../pose.ts';
import { createFinishMarkers } from './createFinishMarkers.ts';

function tileColor(level: Level, x: number, z: number) {
  if (level.palette === 'classic') {
    const column = level.grid === 'hex' ? x + Math.floor(z / 2) : x;
    const lane = ((column + Math.floor(z / 5)) % 8 + 8) % 8;
    if (lane === 1 || lane === 5) {
      return (x + z) % 4 === 0 ? 0xb44e13 : 0xe9aa16;
    }

    return lane < 4 ? 0x3930ad : 0x622899;
  }

  if (level.grid === 'hex') {
    const lane = (x + 2 * z) % 17;
    if (lane === 0 || lane === 1) {
      return 0xb94f46;
    }

    return lane < 5 ? 0x8c973c : 0x15a86c;
  }

  if (level.name === 'Causeway') {
    return 0x075258;
  }

  return (x + 3 * z) % 29 < 2 ? 0x15ad9f : 0x08746c;
}

export function createBoardMesh(level: Level) {
  const group = new THREE.Group();
  const hex = level.grid === 'hex';
  const tile = hex ? new THREE.CylinderGeometry(0.535, 0.535, 0.28, 6) : new THREE.BoxGeometry(0.88, 0.28, 0.88);
  if (hex) {
    tile.rotateY(Math.PI / 2);
  }

  const normals = tile.getAttribute('normal');
  const shades = new Float32Array(normals.count * 3);

  for (let i = 0; i < normals.count; i++) {
    const shade = Math.abs(normals.getY(i)) > 0.5 ? 1 : 0.16;
    shades.fill(shade, 3 * i, 3 * i + 3);
  }

  tile.setAttribute('color', new THREE.BufferAttribute(shades, 3));
  const tiles = new THREE.InstancedMesh(tile, new THREE.MeshBasicMaterial({ vertexColors: true }), level.tiles.size);
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  let index = 0;

  for (const { x, z } of level.tiles.values()) {
    const point = position(level.grid, { x, z, side: 1 }, 0);
    tiles.setMatrixAt(index, matrix.setPosition(point));

    color.set(tileColor(level, x, z));
    color.multiplyScalar(0.69 + ((x * 19 + z * 13) % 11) * 0.030);
    tiles.setColorAt(index++, color);
  }

  group.add(tiles);

  const block = new THREE.BoxGeometry(0.78, 0.76, 0.78);
  const edges = new THREE.EdgesGeometry(block);
  const body = new THREE.MeshBasicMaterial({ color: 0x092e44 });
  const outline = new THREE.LineBasicMaterial({ color: 0x2586ac });

  for (const cell of level.obstacles) {
    const obstacle = new THREE.Mesh(block, body);
    obstacle.position.copy(position(level.grid, cell, 0.51));
    obstacle.add(new THREE.LineSegments(edges, outline));
    group.add(obstacle);
  }

  if (level.speedCells?.length) {
    const marker = new THREE.RingGeometry(0.23, 0.34, hex ? 6 : 4, 1, hex ? 0 : Math.PI / 4);
    const fast = new THREE.MeshBasicMaterial({ color: 0x7dff42 });
    const slow = new THREE.MeshBasicMaterial({ color: 0xff4040 });

    for (const cell of level.speedCells) {
      const mesh = new THREE.Mesh(marker, cell.speed === 'fast' ? fast : slow);
      mesh.position.copy(position(level.grid, cell, 0.146));
      mesh.rotation.x = -cell.side * Math.PI / 2;
      group.add(mesh);
    }
  }

  if (level.finish) {
    group.add(createFinishMarkers(level.grid, level.finish));
  }

  const pyramids = new Map((level.pyramids ?? []).map(cell => {
    const geometry = new THREE.ConeGeometry(0.52, 0.65, 4);
    geometry.rotateY(Math.PI / 4);
    const material = new THREE.MeshBasicMaterial({ color: 0x9752ce });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position(level.grid, cell, 0.465));
    mesh.rotation.x = cell.side === 1 ? 0 : Math.PI;
    group.add(mesh);
    return [cell, mesh] as const;
  }));

  return { group, pyramids };
}
