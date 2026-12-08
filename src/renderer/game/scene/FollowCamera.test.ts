import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { FollowCamera } from './FollowCamera.ts';

const head = {
  point: new Vector3(),
  forward: new Vector3(0, 0, -1),
  up: new Vector3(0, 1, 0),
};

function settle(camera: FollowCamera) {
  camera.update(head, 2000, 2000);
  return camera.view.position.clone();
}

test('cycling the view selects a closer camera and then restores the default', () => {
  const camera = new FollowCamera();
  const normal = settle(camera);

  camera.cycleView();
  const close = settle(camera);
  assert.ok(close.length() < normal.length());

  camera.cycleView();
  assert.ok(settle(camera).distanceTo(normal) < 0.001);
});

test('glance looks to either side without changing the snake heading', () => {
  const camera = new FollowCamera();
  const normal = settle(camera);
  const direction = new Vector3();

  camera.holdGlance(-1, true);
  settle(camera);
  assert.ok(camera.view.getWorldDirection(direction).x < 0);

  camera.holdGlance(-1, false);
  assert.ok(settle(camera).distanceTo(normal) < 0.001);

  camera.holdGlance(1, true);
  settle(camera);
  assert.ok(camera.view.getWorldDirection(direction).x > 0);
  assert.deepEqual(head.forward.toArray(), [0, 0, -1]);

  camera.clearGlance();
  assert.ok(settle(camera).distanceTo(normal) < 0.001);
});
