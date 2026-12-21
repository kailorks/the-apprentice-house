// Two marks on the floor: linen stitches from Ida's feet to the place where a step would close the loop, and a thin
// ring at the end of Nan's arms.
import * as THREE from '../../vendor/three.module.min.js';
import { ARMS_REACH } from '../nan/she-only-walks-on-the-thread.js';
import { loopWithinReach } from '../play/your-next-move.js';
import { LINEN, RED } from './one-red-in-the-dark.js';

export class FloorMarks {
  constructor(scene, nans) {
    const cloth = new THREE.MeshBasicMaterial({ color: LINEN, transparent: true, opacity: 0.9 });
    this.stitches = Array.from({ length: 14 }, () => new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.2), cloth));
    this.rings = nans.map(() => {
      const ring = new THREE.Group(), red = new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.5, depthWrite: false });
      for (let i = 0; i < 20; i++) ring.add(new THREE.Mesh(new THREE.RingGeometry(ARMS_REACH - 0.025, ARMS_REACH + 0.025, 5, 1, (i / 20) * Math.PI * 2, 0.19).rotateX(-Math.PI / 2), red));
      ring.red = red;
      return ring;
    });
    scene.add(...this.stitches, ...this.rings);
  }

  draw(night, time, inside) {
    const loop = inside ? null : loopWithinReach(night, night.nearestNan()), { girl } = night;
    const far = loop ? Math.hypot(loop.at.x - girl.x, loop.at.z - girl.z) : 0, turn = loop ? Math.atan2(loop.at.x - girl.x, loop.at.z - girl.z) : 0;
    this.stitches.forEach((s, i) => {
      const d = 0.45 + i * 0.36;
      s.visible = !!loop && d < far;
      s.position.set(girl.x + Math.sin(turn) * d, 0.05, girl.z + Math.cos(turn) * d);
      s.rotation.y = turn;
    });
    this.rings.forEach((ring, i) => {
      const nan = night.nans[i], d = Math.hypot(nan.x - girl.x, nan.z - girl.z);
      ring.visible = !inside && (nan.mode === 'line' || nan.mode === 'loose') && d < 6.5;
      ring.position.set(nan.x, 0.06, nan.z);
      ring.rotation.y = time * 0.15;
      ring.red.opacity = nan.reach > 0 ? 1 : 0.5;
    });
  }
}
