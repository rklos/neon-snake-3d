import * as THREE from 'three';
import type { Pose } from './pose.ts';

const views = [
  { distance: 8.4, height: 5.2, lookAhead: 0.85 },
  { distance: 5.4, height: 2.7, lookAhead: 0.9 },
];

const demoView = { distance: -8.8, height: 6.8, lookAhead: -1.3 };

export type Glance = -1 | 1;

export class FollowCamera {
  readonly view = new THREE.PerspectiveCamera(53, 1, 0.08, 75);
  private readonly target = this.view.clone();
  private readonly targetFocus = new THREE.Vector3();
  private readonly focus = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();
  private viewIndex = 0;
  private readonly glances = new Set<Glance>();
  private radius = Math.hypot(views[0].distance + views[0].lookAhead, views[0].height);
  private zoom = 1;
  private targetZoom = 1;
  private snap = true;

  private readonly demo: boolean;

  constructor(demo = false) {
    this.demo = demo;
  }

  resize(width: number, height: number) {
    this.view.aspect = width / height;
    this.view.updateProjectionMatrix();
  }

  adjustZoom(delta: number) {
    this.targetZoom = THREE.MathUtils.clamp(this.targetZoom * Math.exp(delta * 0.001), 0.76, 1.34);
  }

  cycleView() {
    this.viewIndex = (this.viewIndex + 1) % views.length;
  }

  holdGlance(side: Glance, held: boolean) {
    if (held) {
      this.glances.add(side);
    } else {
      this.glances.delete(side);
    }
  }

  clearGlance() {
    this.glances.clear();
  }

  reset() {
    this.snap = true;
    this.clearGlance();
  }

  update(head: Pose, motionTime: number, dt: number) {
    const { distance, height, lookAhead } = this.demo ? demoView : views[this.viewIndex];
    const glance = this.demo ? 0.95 : Number(this.glances.has(-1)) - Number(this.glances.has(1));
    this.forward.copy(head.forward).applyAxisAngle(head.up, glance * Math.PI / 5);
    this.target.position.copy(head.point).addScaledVector(this.forward, -distance).addScaledVector(head.up, height);
    this.target.up.copy(head.up);
    this.targetFocus.copy(head.point).addScaledVector(this.forward, lookAhead);
    this.target.lookAt(this.targetFocus);

    const followBlend = this.snap ? 1 : 1 - Math.exp(-motionTime / 55);
    const turnBlend = this.snap ? 1 : 1 - Math.exp(-motionTime / 105);
    this.focus.lerp(this.targetFocus, followBlend);
    this.view.quaternion.slerp(this.target.quaternion, turnBlend);
    this.zoom = THREE.MathUtils.lerp(this.zoom, this.targetZoom, 1 - Math.exp(-dt / 90));
    this.radius = THREE.MathUtils.lerp(this.radius, Math.hypot(distance + lookAhead, height), followBlend);
    this.view.position.set(0, 0, this.radius * this.zoom).applyQuaternion(this.view.quaternion).add(this.focus);
    this.snap = false;
  }
}
