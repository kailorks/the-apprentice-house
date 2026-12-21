// The torch beam as you see it in dusty air: a flat fan from her hand, brightest near it, cut off by every wall it meets.
import * as THREE from '../../vendor/three.module.min.js';
import { firstHit } from '../thread/straight-lines.js';
import { beamNow } from './the-torch-runs-down.js';

const RAYS = 72, RINGS = [0.04, 0.25, 0.5, 0.75, 1];

export class DustyBeam {
  constructor(scene) {
    this.g = new THREE.BufferGeometry();
    this.p = new Float32Array((RAYS + 1) * RINGS.length * 3);
    this.c = new Float32Array(this.p.length);
    const faces = [], n = RINGS.length;
    for (let i = 0; i < RAYS; i++) for (let k = 0; k < n - 1; k++) {
      const a = i * n + k;
      faces.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    }
    this.g.setIndex(faces);
    this.g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    this.g.setAttribute('color', new THREE.BufferAttribute(this.c, 3));
    this.fan = new THREE.Mesh(this.g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.fan.frustumCulled = false;
    scene.add(this.fan);
  }

  follow(night, inside) {
    this.fan.visible = night.lit && !inside;
    if (!this.fan.visible) return;
    const { girl, house } = night, beam = beamNow(night), from = { x: girl.x + Math.sin(girl.facing) * 0.35, z: girl.z + Math.cos(girl.facing) * 0.35 };
    let at = 0;
    for (let i = 0; i <= RAYS; i++) {
      const u = (i / RAYS) * 2 - 1, turn = girl.facing + u * beam.half * 1.08, dx = Math.sin(turn) * beam.far, dz = Math.cos(turn) * beam.far;
      const hit = firstHit(from, { x: from.x + dx, z: from.z + dz }, house.walls), edge = Math.min(1, (1 - Math.abs(u)) * 5);
      for (const r of RINGS) {
        const d = r * hit, glow = 0.2 * edge * (1 - d) ** 1.6 * (night.hard ? 1.8 : 1);
        this.p.set([from.x + dx * d, 1.02, from.z + dz * d], at);
        this.c.set([glow, glow * 0.82, glow * 0.55], at);
        at += 3;
      }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
  }
}
