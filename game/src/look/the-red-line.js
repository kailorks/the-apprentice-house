// Draws the thread at hip height, taut from corner to corner. It barely shows until it is lit or plucked; then a red
// pulse runs along it. Loops she was sewn into stay where they fell.
import * as THREE from '../../vendor/three.module.min.js';
import { apart, between } from '../thread/straight-lines.js';
import { inTheBeam } from '../light/the-torch-runs-down.js';
import { RED } from './one-red-in-the-dark.js';

const PIECES = 900, STEP = 0.22, HIP = 0.74, UP = new THREE.Vector3(0, 1, 0);

export class RedLine {
  constructor(scene) {
    const rod = new THREE.CylinderGeometry(0.5, 0.5, 1, 6).rotateX(Math.PI / 2), flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.rods = new THREE.InstancedMesh(rod, new THREE.MeshBasicMaterial({ toneMapped: false }), PIECES);
    this.glow = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, map: softEdge() }), PIECES);
    for (const m of [this.rods, this.glow]) {
      m.frustumCulled = false;
      m.setColorAt(0, new THREE.Color());
      scene.add(m);
    }
    this.red = new THREE.Color(RED);
    this.dim = new THREE.Color();
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
  }

  draw(night, time, inside) {
    this.n = 0;
    const { line, pulse } = night, hands = night.nans.filter((k) => k.mode === 'line');
    if (line) this.lay(line.run(), (p, s) => {
      let shine = inTheBeam(night, p) ? 1 : 0.42;
      if (pulse) shine = Math.max(shine, s > pulse.s ? Math.min(1, 0.35 + pulse.shown / 3) : 0, 1.5 - Math.abs(s - pulse.s) * 0.8);
      return shine;
    }, (s) => {
      let shake = 0;
      for (const k of hands) shake += Math.exp(-Math.abs(s - k.s - 0.6)) * 0.035;
      return Math.sin(time * 34 + s * 5) * shake;
    }, inside);
    for (const d of night.dropped) this.lay(d.points, (p) => (inTheBeam(night, p) ? 0.75 : 0.3), () => 0, inside, d.knot && d.age < 30 ? HIP : 0.05);
    for (const m of [this.rods, this.glow]) {
      m.count = this.n;
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    }
  }

  lay(points, shineAt, shakeAt, inside, high = HIP) {
    let s = 0;
    const thick = inside ? 0.014 : 0.036;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1], len = apart(a, b), n = Math.max(1, Math.ceil(len / STEP));
      const turn = Math.atan2(b.x - a.x, b.z - a.z);
      for (let k = 0; k < n && this.n < PIECES; k++) {
        const p = between(a, b, (k + 0.5) / n), at = s + ((k + 0.5) / n) * len, shine = shineAt(p, at), one = shakeAt(s + (k / n) * len), two = shakeAt(s + ((k + 1) / n) * len), shake = (one + two) / 2;
        this.q.setFromAxisAngle(UP, turn + Math.atan2(two - one, len / n));
        const place = new THREE.Vector3(p.x + Math.cos(turn) * shake, high, p.z - Math.sin(turn) * shake);
        this.m.compose(place, this.q, new THREE.Vector3(thick, thick, len / n + 0.01));
        this.rods.setMatrixAt(this.n, this.m);
        this.rods.setColorAt(this.n, this.dim.copy(this.red).multiplyScalar(shine));
        this.m.compose(place, this.q, new THREE.Vector3(inside ? 0.05 : 0.42, 1, len / n));
        this.glow.setMatrixAt(this.n, this.m);
        this.glow.setColorAt(this.n, this.dim.copy(this.red).multiplyScalar(shine * shine));
        this.n++;
      }
      s += len;
    }
  }
}

function softEdge() {
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.width = 32;
  cv.height = 4;
  const f = g.createLinearGradient(0, 0, 32, 0);
  f.addColorStop(0, '#000');
  f.addColorStop(0.5, '#fff');
  f.addColorStop(1, '#000');
  g.fillStyle = f;
  g.fillRect(0, 0, 32, 4);
  return new THREE.CanvasTexture(cv);
}
