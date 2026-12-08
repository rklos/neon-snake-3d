import * as THREE from 'three';
import { createSnakeHead } from './createSnakeHead.ts';
import type { Pose } from '../pose.ts';
import type { Trail } from './snakeTrail.ts';

const profile = [
  { offset: -0.73, height: 0.12, color: 0xc01810 },
  { offset: 0, height: 0.179, color: 0xee2219 },
  { offset: 0.73, height: 0.12, color: 0xda160f },
  { offset: 0.95, height: -0.021, color: 0xa6100b },
  { offset: 1, height: -0.037, color: 0xfff4ef },
  { offset: 1, height: -0.062, color: 0xfff4ef },
  { offset: 0.88, height: -0.073, color: 0x670804 },
  { offset: -0.88, height: -0.073, color: 0x670804 },
  { offset: -1, height: -0.062, color: 0xfff4ef },
  { offset: -1, height: -0.037, color: 0xfff4ef },
  { offset: -0.95, height: -0.021, color: 0xb5140b },
];

const bodyWidth = 0.285;
const tailLength = 1.63;
const seamSpacing = 0.77;
const seamPath = [9, 10, 0, 1, 2, 3, 4];

function tailScale(remaining: number) {
  return THREE.MathUtils.clamp(remaining / tailLength, 0, 1);
}

export function createSnakeModel() {
  const group = new THREE.Group();
  const head = createSnakeHead();
  const geometry = new THREE.BufferGeometry();
  const skin = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true }));
  skin.frustumCulled = false;

  const trim = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffe6dc }));
  trim.frustumCulled = false;
  group.add(head, skin, trim);
  const colors = profile.map(face => new THREE.Color(face.color));
  const lateral = new THREE.Vector3();
  const vertex = new THREE.Vector3();
  let capacity = 0;
  let positions: THREE.BufferAttribute;
  let lines: THREE.BufferAttribute;
  let lineCount = 0;

  function resize(samples: number) {
    capacity = Math.max(samples, Math.max(64, capacity * 2));
    positions = new THREE.BufferAttribute(new Float32Array(capacity * profile.length * 3), 3);
    const seamVertices = Math.ceil(capacity / (9 * seamSpacing)) * (seamPath.length - 1) * 2;
    lines = new THREE.BufferAttribute(new Float32Array(seamVertices * 3), 3);
    const palette = new Float32Array(positions.array.length);
    const indices = [];

    for (let i = 0; i < capacity; i++) {
      for (let j = 0; j < profile.length; j++) {
        const start = i * profile.length;
        const index = start + j;
        colors[j].toArray(palette, index * 3);

        if (i > 0) {
          const next = start + (j + 1) % profile.length;
          const rear = index - profile.length;
          const rearNext = next - profile.length;
          indices.push(rear, next, rearNext, rear, index, next);
        }
      }
    }

    geometry.dispose();
    trim.geometry.dispose();
    geometry.setAttribute('position', positions);
    geometry.setAttribute('color', new THREE.BufferAttribute(palette, 3));
    geometry.setIndex(indices);
    trim.geometry.setAttribute('position', lines);
  }

  function drawSeams(trail: Trail) {
    for (let distance = 0.68; distance < trail.length - 0.18; distance += seamSpacing) {
      for (let i = 1; i < seamPath.length; i++) {
        for (const index of [seamPath[i - 1], seamPath[i]]) {
          const face = profile[index];
          const offset = distance - 0.10 * (1 - Math.abs(face.offset));
          const { point, up, forward } = trail.at(offset);
          const taper = tailScale(trail.length - offset);
          lateral.crossVectors(forward, up).normalize();
          vertex.copy(point)
            .addScaledVector(lateral, face.offset * (bodyWidth * taper + 0.004))
            .addScaledVector(up, face.height * taper + 0.008);
          lines.setXYZ(lineCount++, vertex.x, vertex.y, vertex.z);
        }
      }
    }
  }

  function draw(trail: Trail, tip: Pose) {
    head.position.copy(tip.point);
    head.up.copy(tip.up);
    head.lookAt(head.position.clone().add(tip.forward));

    const samples = Math.ceil(trail.length * 9) + 1;
    if (samples > capacity) {
      resize(samples);
    }

    lineCount = 0;
    for (let i = 0; i < samples; i++) {
      const distance = samples === 1 ? 0 : i * trail.length / (samples - 1);
      const { point, up, forward } = trail.at(distance);
      const taper = tailScale(trail.length - distance);
      const width = bodyWidth * taper;
      lateral.crossVectors(forward, up).normalize();

      for (let j = 0; j < profile.length; j++) {
        const face = profile[j];
        vertex.copy(point).addScaledVector(lateral, face.offset * width).addScaledVector(up, face.height * taper);
        positions.setXYZ(i * profile.length + j, vertex.x, vertex.y, vertex.z);
      }

    }

    drawSeams(trail);
    geometry.setDrawRange(0, (samples - 1) * profile.length * 6);
    trim.geometry.setDrawRange(0, lineCount);
    positions.needsUpdate = true;
    lines.needsUpdate = true;
  }

  return { group, draw };
}
