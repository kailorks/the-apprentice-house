// A bench for making things out of plain shapes. Everything one bench makes is joined into a single mesh per
// material, so a house full of furniture is a few dozen draws.
import * as THREE from '../../vendor/three.module.min.js';
import { MATERIALS } from './one-red-in-the-dark.js';

const made = {};
export function material(name) {
  return (made[name] ||= new THREE.MeshStandardMaterial({ color: MATERIALS[name], roughness: name === 'glass' || name === 'water' ? 0.25 : name === 'brass' || name === 'iron' ? 0.55 : 0.92, metalness: name === 'brass' || name === 'iron' ? 0.4 : 0, vertexColors: true }));
}

const shapes = {
  box: new THREE.BoxGeometry(1, 1, 1),
  rod: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  cone: new THREE.CylinderGeometry(0.28, 0.5, 1, 12),
  ball: new THREE.SphereGeometry(0.5, 12, 9),
  disc: new THREE.CylinderGeometry(0.5, 0.47, 1, 40),
  egg: new THREE.SphereGeometry(0.5, 32, 24),
};
for (const k of Object.keys(shapes)) shapes[k] = shapes[k].toNonIndexed();

export class Bench {
  constructor() {
    this.piles = {};
    this.frame = new THREE.Matrix4();
  }

  // everything after this stands at x, z turned to face its room
  at(x, z, turn = 0, y = 0) {
    this.frame.makeRotationY(turn).setPosition(x, y, z);
    return this;
  }

  put(shape, mat, x, y, z, w, h, d, { rx = 0, ry = 0, rz = 0, shade = 1 } = {}) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(w, h, d));
    this.add(shapes[shape], mat, m, shade);
    return this;
  }

  add(geometry, mat, m, shade = 1) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry, pile = (this.piles[mat] ||= { p: [], n: [], c: [] });
    const full = new THREE.Matrix4().multiplyMatrices(this.frame, m), turn = new THREE.Matrix3().getNormalMatrix(full), v = new THREE.Vector3();
    const { position, normal } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(full);
      pile.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize();
      pile.n.push(v.x, v.y, v.z);
      pile.c.push(shade, shade, shade);
    }
  }

  box = (mat, x, y, z, w, h, d, o) => this.put('box', mat, x, y, z, w, h, d, o);
  rod = (mat, x, y, z, r, h, o) => this.put('rod', mat, x, y, z, r * 2, h, r * 2, o);
  cone = (mat, x, y, z, r, h, o) => this.put('cone', mat, x, y, z, r * 2, h, r * 2, o);
  ball = (mat, x, y, z, w, h, d, o) => this.put('ball', mat, x, y, z, w, h ?? w, d ?? w, o);

  finish() {
    const group = new THREE.Group();
    for (const [mat, { p, n, c }] of Object.entries(this.piles)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      const mesh = new THREE.Mesh(g, material(mat));
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}
