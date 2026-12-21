// The torch as light: warm and hard in the middle, gone by nine metres, and stopped dead by every corner. A little
// spills back on the hand that holds it. When the cells run low it browns and stutters.
import * as THREE from '../../vendor/three.module.min.js';
import { beamNow } from './the-torch-runs-down.js';

export class TorchLight {
  constructor(scene) {
    this.cone = new THREE.SpotLight('#ffdfae', 60, 13, 0.6, 0.55, 1.25);
    this.cone.castShadow = true;
    this.cone.shadow.mapSize.set(2048, 2048);
    this.cone.shadow.camera.near = 0.2;
    this.cone.shadow.camera.far = 14;
    this.cone.shadow.bias = -0.0015;
    this.cone.shadow.normalBias = 0.02;
    this.cone.shadow.radius = 3;
    this.spill = new THREE.PointLight('#cfd6d2', 1.5, 3.4, 1.4);
    this.dark = new THREE.HemisphereLight('#6f93ad', '#1c1a1c', 1.35);
    scene.add(this.cone, this.cone.target, this.spill, this.dark);
  }

  follow(night, time, inside) {
    const { girl } = night, beam = beamNow(night), low = night.battery < 18, fx = Math.sin(girl.facing), fz = Math.cos(girl.facing);
    const stutter = low ? (Math.sin(time * 31) * Math.sin(time * 7.3) > 0.55 ? 0.25 : 0.75) : 1 - 0.03 * Math.sin(time * 17);
    this.cone.visible = night.lit;
    this.cone.color.set(low ? '#e8a765' : '#ffdfae');
    this.cone.position.set(girl.x + fx * 0.3 - fz * 0.16, inside ? 1.2 : 1.05, girl.z + fz * 0.3 + fx * 0.16);
    this.cone.target.position.set(girl.x + fx * 6, night.hard ? 0.95 : inside ? 0.85 : 0.9, girl.z + fz * 6);
    this.cone.angle += (beam.half * 1.18 - this.cone.angle) * 0.35;
    this.cone.decay = inside ? 0.8 : 1.25;
    this.cone.intensity = (inside ? (night.hard ? 40 : 19) : night.hard ? 170 : 80) * stutter;
    this.cone.distance = beam.far + 3.5;
    this.dark.intensity = inside ? 0.55 : 1.5;
    this.spill.position.set(girl.x + fx * 0.5, 1.5, girl.z + fz * 0.5);
    this.spill.intensity = (night.lit ? 2 : 0.9) * (inside ? 0.35 : 1);
  }

  // dropped, and still burning: light from below, from one side
  lieOnTheFloor(x, z, at, time) {
    this.cone.visible = true;
    this.cone.position.set(x, 0.12, z);
    this.cone.target.position.set(at.x, 1.85, at.z);
    this.cone.angle = 0.33;
    this.cone.penumbra = 0.9;
    this.cone.color.set('#ffd79c');
    this.cone.intensity = 21 * (Math.sin(time * 23) * Math.sin(time * 5.1) > 0.7 ? 0.5 : 1);
    this.spill.intensity = 0;
    this.dark.intensity = 0.25;
  }
}
