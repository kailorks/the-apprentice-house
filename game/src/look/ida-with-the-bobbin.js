// Ida Marl, small in a borrowed coat: torch in the right hand, bobbin in the left.
import * as THREE from '../../vendor/three.module.min.js';
import { Bench } from './carpenter.js';
import { RED } from './one-red-in-the-dark.js';

export class IdaFigure {
  constructor() {
    this.all = new THREE.Group();
    const b = new Bench();
    b.cone('straw', 0, 0.78, 0, 0.26, 0.78, { shade: 1.25 });
    b.box('straw', 0, 1.13, 0, 0.44, 0.2, 0.24, { shade: 1.3 });
    b.box('sheet', 0, 1.22, 0.02, 0.24, 0.07, 0.26, { shade: 1.1 });
    b.ball('skin', 0, 1.38, 0.02, 0.23, 0.27, 0.24, { shade: 1.1 });
    b.ball('darkwood', 0, 1.42, -0.04, 0.28, 0.29, 0.27, { shade: 0.8 });
    b.ball('darkwood', 0, 1.38, -0.19, 0.14, 0.14, 0.12, { shade: 0.8 });
    b.box('straw', 0.25, 1.0, 0.12, 0.1, 0.1, 0.36, { rx: 0.35, shade: 1.15 });
    b.box('straw', -0.25, 0.95, 0.12, 0.1, 0.1, 0.36, { rx: 0.35, shade: 1.15 });
    b.rod('iron', 0.25, 1.03, 0.4, 0.035, 0.24, { rx: Math.PI / 2 });
    this.body = b.finish();
    this.body.children.forEach((m) => { m.material = m.material.clone(); m.material.emissive = m.material.color.clone(); m.material.emissiveIntensity = 0.13; });
    this.legs = [-1, 1].map((side) => {
      const l = new Bench();
      l.box('darkwood', 0, -0.2, 0, 0.12, 0.42, 0.13);
      l.box('soot', 0, -0.4, 0.04, 0.12, 0.09, 0.24);
      const g = l.finish();
      g.position.set(side * 0.1, 0.44, 0);
      return g;
    });
    this.bobbin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.17, 12), new THREE.MeshBasicMaterial({ color: RED }));
    this.bobbin.position.set(-0.25, 0.94, 0.34);
    this.bobbin.rotation.z = Math.PI / 2;
    this.all.add(this.body, ...this.legs, this.bobbin);
  }

  follow(night, inside) {
    const { girl } = night;
    this.all.visible = !inside;
    this.all.position.set(girl.x, Math.abs(Math.sin(girl.walked * 3.4)) * 0.03, girl.z);
    this.all.rotation.y = girl.facing;
    const stride = girl.gait === 'still' ? 0 : Math.sin(girl.walked * 3.4) * 0.6;
    this.legs[0].rotation.x = stride;
    this.legs[1].rotation.x = -stride;
    const fat = 0.35 + 0.65 * (night.threadLeft() / Math.max(1, night.bobbin));
    this.bobbin.scale.set(fat, 1, fat);
  }
}
