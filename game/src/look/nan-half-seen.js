// Nan Bobbin: a wooden bobbin where a body should be, wound with every yard she has taken, a cloth sewn over her
// face, and arms made for one job. She is lit by nothing of her own, so you only ever get the part the torch catches.
import * as THREE from '../../vendor/three.module.min.js';
import { Bench } from './carpenter.js';
import { RED } from './one-red-in-the-dark.js';

const limbShape = new THREE.CylinderGeometry(0.5, 0.34, 1, 14).toNonIndexed();
limbShape.setAttribute('color', new THREE.Float32BufferAttribute(new Array(limbShape.attributes.position.count * 3).fill(1), 3));
const BONE = new THREE.MeshStandardMaterial({ color: '#a3967f', roughness: 0.95 });
const UP = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3();

function limb(mesh, a, b, thick) {
  way.subVectors(b, a);
  mesh.position.copy(a).addScaledVector(way, 0.5);
  mesh.scale.set(thick, way.length(), thick);
  mesh.quaternion.setFromUnitVectors(UP, way.normalize());
}

// no face: a long head under muslin, sunk where the eyes should be, closed down the middle by somebody in a hurry
function sewnShut() {
  const head = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: '#aca08a', roughness: 1, vertexColors: true, side: THREE.DoubleSide });
  const g = new THREE.SphereGeometry(0.5, 48, 40), p = g.attributes.position, shade = [], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const hollow = Math.max(...[-0.17, 0.17].map((x) => Math.exp(-(((v.x - x) / 0.115) ** 2) - ((v.y - 0.1) / 0.1) ** 2))) * (v.z > 0 ? 1 : 0);
    const mouth = Math.exp(-((v.x / 0.17) ** 2) - ((v.y + 0.23) / 0.075) ** 2) * (v.z > 0 ? 1 : 0), fold = Math.sin(v.x * 34 + v.y * 9) * 0.008;
    const chin = v.y < 0 ? 1 + v.y * 0.75 : 1;
    p.setXYZ(i, v.x * chin * 0.27 * (1 + fold), v.y * 0.46, (v.z * chin - hollow * 0.13 - mouth * 0.07 + fold) * 0.3);
    const dark = 1 - 0.72 * hollow - 0.55 * mouth;
    shade.push(dark, dark, dark);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
  g.computeVertexNormals();
  const face = new THREE.Mesh(g, cloth);
  face.position.y = 0.12;
  const seam = new THREE.MeshStandardMaterial({ color: '#140506', roughness: 0.7 }), bar = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 13; i++) {
    const y = 0.31 - i * 0.031, t = (y - 0.12) / 0.23, out = 0.15 * Math.sqrt(Math.max(0.05, 1 - t * t)) * (t < 0 ? 1 + t * 0.36 : 1), st = new THREE.Mesh(bar, seam);
    st.scale.set(0.052 + (i % 3) * 0.008, 0.0055, 0.012);
    st.position.set(0.006 * Math.sin(i * 2), y, out + 0.001);
    st.rotation.z = Math.sin(i * 5.1) * 0.35;
    head.add(st);
  }
  const veil = new THREE.CylinderGeometry(0.13, 0.36, 0.72, 40, 8, true, Math.PI * 0.3, Math.PI * 1.4), q = veil.attributes.position, pale = [];
  for (let i = 0; i < q.count; i++) {
    const a = Math.atan2(q.getX(i), q.getZ(i)), low = 0.36 - q.getY(i), ripple = 1 + Math.sin(a * 11) * 0.07 * low;
    q.setXYZ(i, q.getX(i) * ripple, q.getY(i) - Math.abs(Math.sin(a * 4)) * 0.07 * low, q.getZ(i) * ripple - low * 0.06);
    pale.push(0.85, 0.85, 0.85);
  }
  veil.setAttribute('color', new THREE.Float32BufferAttribute(pale, 3));
  veil.computeVertexNormals();
  const hood = new THREE.Mesh(veil, cloth), crown = new THREE.Mesh(new THREE.SphereGeometry(0.155, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), hood.material);
  crown.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(crown.geometry.attributes.position.count * 3).fill(0.85), 3));
  hood.position.set(0, -0.02, -0.03);
  crown.position.set(0, 0.235, -0.02);
  for (const m of [face, hood, crown]) m.castShadow = m.receiveShadow = true;
  head.add(face, hood, crown);
  return head;
}

export class NanFigure {
  constructor(second) {
    this.all = new THREE.Group();
    this.all.scale.setScalar(second ? 0.98 : 1.12);
    const skirt = new Bench();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, long = 0.78 + ((i * 7) % 5) * 0.05;
      skirt.box('sheet', Math.sin(a) * 0.27, 0.92 - long / 2, Math.cos(a) * 0.27, 0.13, long, 0.02, { ry: a, shade: 0.24 + ((i * 3) % 4) * 0.06 });
    }
    skirt.cone('sheet', 0, 0.62, 0, 0.27, 0.8, { shade: 0.22 });
    skirt.put('disc', 'darkwood', 0, 1.0, 0, 0.66, 0.055, 0.66, { shade: 0.7 });
    skirt.put('disc', 'darkwood', 0, 1.74, 0, 0.7, 0.065, 0.7, { shade: 0.8 });
    skirt.rod('darkwood', 0, 1.4, 0, 0.1, 0.8);
    skirt.put('disc', 'linen', 0, 1.93, 0.03, 0.085, 0.36, 0.085, { rx: 0.25, shade: 0.6 });
    this.body = skirt.finish();
    this.wound = new THREE.Group();
    const thread = [new THREE.MeshStandardMaterial({ color: '#560c12', roughness: 0.75 }), new THREE.MeshStandardMaterial({ color: '#38070b', roughness: 0.8 })];
    for (let i = 0; i < 34; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.185 + 0.05 * Math.sin((i / 33) * Math.PI) + (i % 3) * 0.004, 0.0135, 6, 40), thread[i % 2]);
      ring.rotation.set(Math.PI / 2 + Math.sin(i * 2.3) * 0.035, 0, 0);
      ring.position.y = 1.045 + i * 0.0202;
      ring.castShadow = true;
      this.wound.add(ring);
    }
    this.head = sewnShut();
    this.head.position.set(0, 2.08, 0.1);
    this.all.add(this.body, this.wound, this.head);
    this.arms = [-1, 1].map((side) => {
      const upper = new THREE.Mesh(limbShape, BONE), lower = new THREE.Mesh(limbShape, BONE), fingers = Array.from({ length: 4 }, () => new THREE.Mesh(limbShape, BONE));
      for (const m of [upper, lower, ...fingers]) {
        m.castShadow = true;
        this.all.add(m);
      }
      return { side, upper, lower, fingers, shoulder: new THREE.Vector3(side * 0.33, 1.72, 0.03), hand: new THREE.Vector3(), elbow: new THREE.Vector3() };
    });
    this.glow = new THREE.PointLight(RED, 0, 2.6, 1.6);
    this.taut = new THREE.Mesh(limbShape, new THREE.MeshBasicMaterial({ color: RED, toneMapped: false }));
    this.taut.scale.setScalar(0);
    this.all.add(this.taut);
    this.glow.position.set(0, 0.85, 0.9);
    this.all.add(this.glow);
  }

  follow(night, nan, time, dt) {
    this.all.visible = nan.mode !== 'waiting';
    if (!this.all.visible) return;
    const mood = nan.mode === 'sewn' ? 'sewn' : nan.reach > 0 ? 'reach' : nan.stopped > 0 ? 'stopped' : 'walk';
    this.all.position.set(nan.x, 0, nan.z);
    let turn = (mood === 'reach' ? Math.atan2(night.girl.x - nan.x, night.girl.z - nan.z) : nan.heading) - this.all.rotation.y;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    this.all.rotation.y += turn * Math.min(1, dt * 5);
    const sway = Math.sin(nan.walked * 2.6);
    this.body.rotation.z = sway * 0.035;
    this.wound.scale.set(1 + night.spent * 0.012, 1, 1 + night.spent * 0.012);
    this.head.rotation.set(mood === 'stopped' ? 0.5 : 0.18, Math.sin(time * 0.7) * 0.3, 0.3 + Math.sin(time * 0.43) * 0.12);
    this.glow.intensity = night.pulse ? 1.1 * Math.min(1, night.pulse.shown) : mood === 'reach' ? 0.9 : 0.12;
    for (const arm of this.arms) this.moveArm(arm, mood, nan, time);
  }

  // over you, with the last of your thread pulled tight between her hands
  loom(turn, time) {
    this.all.rotation.y = turn;
    this.head.rotation.set(0.42, 0.1, 0.34 + Math.sin(time * 0.6) * 0.04);
    this.glow.intensity = 0.12;
    for (const arm of this.arms) {
      const { side, hand, elbow, shoulder } = arm;
      hand.set(side * 0.34 + 0.02, 1.5 + side * 0.06 + Math.sin(time * 1.3 + side) * 0.012, 0.74);
      elbow.addVectors(shoulder, hand).multiplyScalar(0.5);
      elbow.x += side * 0.2;
      elbow.y -= 0.24;
      limb(arm.upper, shoulder, elbow, 0.085);
      limb(arm.lower, elbow, hand, 0.06);
      if (side > 0) limb(this.taut, new THREE.Vector3(-0.5, 1.44, 0.8), new THREE.Vector3(0.56, 1.58, 0.8), 0.013);
      arm.fingers.forEach((f, i) => limb(f, hand, new THREE.Vector3(hand.x - side * (0.05 + i * 0.012), hand.y + 0.075 - i * 0.05, hand.z + 0.13 - Math.abs(i - 1) * 0.02), 0.024));
    }
  }

  moveArm(arm, mood, nan, time) {
    const { side, hand, elbow, shoulder } = arm, along = (nan.walked * 1.5 + (side > 0 ? 0.5 : 0)) % 1;
    if (mood === 'reach') hand.set(side * 0.16, 1.05, 1.35 - nan.reach * 0.6);
    else if (nan.why === 'covering her face' && mood === 'stopped') hand.set(side * 0.1, 2.1, 0.32);
    else if (mood === 'sewn') hand.set(side * (0.3 + 0.12 * Math.sin(time * 9 + side)), 1.0 + 0.16 * Math.sin(time * 11 + side * 2), 0.42);
    else hand.set(side * 0.05, 0.74 + Math.sin(along * Math.PI) * 0.13, 0.95 - along * 0.55);
    elbow.addVectors(shoulder, hand).multiplyScalar(0.5);
    elbow.x += side * 0.26;
    elbow.y += 0.12;
    limb(arm.upper, shoulder, elbow, 0.085);
    limb(arm.lower, elbow, hand, 0.062);
    arm.fingers.forEach((f, i) => limb(f, hand, new THREE.Vector3(hand.x + (i - 1.5) * 0.045 - side * 0.02, hand.y - 0.13 - (i % 2) * 0.03, hand.z + 0.12), 0.022));
  }
}
