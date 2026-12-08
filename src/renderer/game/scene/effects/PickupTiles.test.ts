import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Color, Mesh, MeshBasicMaterial } from 'three';
import { PickupTiles } from './PickupTiles.ts';
import { createEnergy } from './createEnergy.ts';

test('pickup tiles pulse in the pickup color on the correct face', () => {
  const tiles = new PickupTiles();
  const color = new Color(0xab73ff);
  tiles.draw(0, 'hex', { x: 2, z: 3, side: -1 }, color, 0);
  const rim = tiles.group.children[1] as Mesh<never, MeshBasicMaterial>;
  const opacity = rim.material.opacity;
  assert.ok(rim.position.y < -0.14);
  assert.equal(rim.rotation.x, Math.PI / 2);
  assert.ok(rim.material.color.equals(color));

  tiles.draw(0, 'hex', { x: 2, z: 3, side: -1 }, color, 400);
  assert.notEqual(rim.material.opacity, opacity);
  tiles.dispose();
});

test('the shared beat overrides each tile’s independent glow phase', () => {
  const tiles = new PickupTiles();
  const color = new Color(0x52ed29);
  tiles.draw(0, 'square', { x: 2, z: 3, side: 1 }, color, 0, 0);
  const first = tiles.group.children[1] as Mesh<never, MeshBasicMaterial>;
  const resting = first.material.opacity;

  tiles.draw(0, 'square', { x: 2, z: 3, side: 1 }, color, 0, 1);
  tiles.draw(1, 'square', { x: 5, z: 7, side: 1 }, color, 400, 1);
  const second = tiles.group.children[3] as Mesh<never, MeshBasicMaterial>;
  assert.ok(first.material.opacity > resting);
  assert.equal(first.material.opacity, second.material.opacity);
  tiles.dispose();
});

test('the pickup model and its neon disappear together on contact', () => {
  const effect = createEnergy();
  const pickup = { x: 2, z: 3, side: 1 } as const;
  const [pellets, , tiles] = effect.group.children;

  effect.draw('square', [], pickup, 0.71, 0);
  assert.ok(pellets.children[0].visible);
  assert.ok(tiles.children[1].visible);

  effect.draw('square', [], pickup, 0.72, 0);
  assert.equal(pellets.children[0].visible, false);
  assert.equal(tiles.children[1].visible, false);
  effect.dispose();
});
