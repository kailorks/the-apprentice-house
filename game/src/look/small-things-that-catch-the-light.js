// The small bright things: a stitched name in a half-open drawer, a pin standing in the floor, black thread across a
// doorway, chalk marks pointing home.
import * as THREE from '../../vendor/three.module.min.js';
import { inTheBeam } from '../light/the-torch-runs-down.js';
import { apart } from '../thread/straight-lines.js';
import { LINEN, RED } from './one-red-in-the-dark.js';

function star(colour) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.width = cv.height = 96;
  const f = g.createRadialGradient(48, 48, 1, 48, 48, 46);
  f.addColorStop(0, colour);
  f.addColorStop(0.25, colour + '88');
  f.addColorStop(1, colour + '00');
  g.fillStyle = f;
  g.fillRect(0, 0, 96, 96);
  g.fillStyle = '#fff';
  for (const [w, h] of [[70, 3], [3, 70]]) g.fillRect(48 - w / 2, 48 - h / 2, w, h);
  return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
}

export class SmallThings {
  constructor(scene, night) {
    this.glints = night.hidden.map((h) => {
      const s = new THREE.Sprite(star(h.what === 'tape' ? RED : LINEN));
      s.position.set((h.x + h.thing.x) / 2, Math.min(1, h.thing.h * 0.75) + 0.12, (h.z + h.thing.z) / 2);
      scene.add(s);
      return s;
    });
    const black = new THREE.MeshStandardMaterial({ color: '#0b0b0d', roughness: 0.2, metalness: 0.7 });
    this.wires = night.wires.map((w) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.15, 5), black);
      m.rotation.set(w.upright ? Math.PI / 2 : 0, 0, w.upright ? 0 : Math.PI / 2);
      m.position.set(w.x, 0.3, w.z);
      const shine = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.15, 5), new THREE.MeshBasicMaterial({ color: '#9fb4c0', transparent: true, opacity: 0 }));
      m.add(shine);
      m.shine = shine.material;
      scene.add(m);
      return m;
    });
    this.scene = scene;
    this.pins = [];
    if (night.kit.chalk) this.chalkTheWay(night);
  }

  chalkTheWay({ house }) {
    const mark = new THREE.MeshBasicMaterial({ color: LINEN, transparent: true, opacity: 0.35 });
    for (const d of house.doors) {
      const way = house.floor.way(d, house.inside)?.[2];
      if (!way) continue;
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 3), mark);
      arrow.rotation.set(Math.PI / 2, 0, -Math.atan2(way.x - d.x, way.z - d.z), 'YXZ');
      arrow.rotation.set(0, 0, 0);
      arrow.lookAt(way.x - d.x, 0, way.z - d.z);
      arrow.rotateX(Math.PI / 2);
      arrow.scale.z = 0.05;
      arrow.position.set(d.x, 0.03, d.z);
      this.scene.add(arrow);
    }
  }

  draw(night, time) {
    night.hidden.forEach((h, i) => {
      const s = this.glints[i], near = apart(h, night.girl) < 1.3;
      s.visible = h.seen && !h.taken;
      const size = (inTheBeam(night, h) || near ? 0.62 : 0.26) * (1 + 0.16 * Math.sin(time * 5 + i));
      s.scale.set(size, size, 1);
    });
    night.wires.forEach((w, i) => {
      this.wires[i].visible = w.whole;
      this.wires[i].shine.opacity = inTheBeam(night, w) ? 0.75 + 0.25 * Math.sin(time * 9) : 0;
    });
    while (this.pins.length < night.pins.length) this.pins.push(this.standAPin(night.pins[this.pins.length]));
  }

  standAPin(at) {
    const pin = new THREE.Group(), head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#f2ead6' }));
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 0.86, 5), new THREE.MeshStandardMaterial({ color: '#c9ccc8', metalness: 0.6, roughness: 0.3 }));
    head.position.y = 0.88;
    stem.position.y = 0.43;
    pin.add(head, stem);
    pin.position.set(at.x, 0, at.z);
    pin.rotation.z = 0.12;
    this.scene.add(pin);
    return pin;
  }
}
