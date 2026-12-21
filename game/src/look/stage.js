// The camera's two places: above the house with its roof off, or behind Ida's own eyes.
import * as THREE from '../../vendor/three.module.min.js';
import { DustyBeam } from '../light/the-beam-in-the-dust.js';
import { TorchLight } from '../light/a-cone-that-falls-off.js';
import { IdaFigure } from './ida-with-the-bobbin.js';
import { NanFigure } from './nan-half-seen.js';
import { INK } from './one-red-in-the-dark.js';
import { SmallThings } from './small-things-that-catch-the-light.js';
import { raiseTheHouse } from './the-house-with-its-roof-off.js';
import { RedLine } from './the-red-line.js';
import { FloorMarks } from './the-step-that-closes-it.js';

export class Stage {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.camera = new THREE.PerspectiveCamera(34, 1.6, 0.05, 80);
    this.eye = { yaw: Math.PI / 2, pitch: 0 };
    this.inside = false;
    this.look = null;
    addEventListener('resize', () => this.fit());
    this.fit();
  }

  fit() {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.setSize(innerWidth, innerHeight);
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
  }

  set(night) {
    if (this.fallen) this.inside = this.chosen; // she sees the next night the way she was seeing this one
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(INK);
    this.scene.fog = new THREE.Fog(INK, 60, 70);
    this.house = raiseTheHouse(night.house);
    this.ida = new IdaFigure();
    this.nans = night.nans.map((n) => new NanFigure(n.order));
    this.scene.add(this.house, this.ida.all, ...this.nans.map((n) => n.all));
    this.torch = new TorchLight(this.scene);
    this.beam = new DustyBeam(this.scene);
    this.line = new RedLine(this.scene);
    this.small = new SmallThings(this.scene, night);
    this.marks = new FloorMarks(this.scene, night.nans);
    this.fallen = null;
    this.at = null;
    this.goInside(this.inside);
  }

  goInside(inside) {
    this.inside = inside;
    this.house.showFromInside(inside);
    this.scene.fog.near = inside ? 5 : 60;
    this.scene.fog.far = inside ? 17 : 70;
    this.camera.fov = inside ? 66 : 34;
    this.camera.updateProjectionMatrix();
  }

  draw(night, time, dt) {
    const { girl } = night;
    this.ida.follow(night, this.inside);
    this.nans.forEach((f, i) => f.follow(night, night.nans[i], time, dt));
    this.torch.follow(night, time, this.inside);
    this.beam.follow(night, this.inside);
    this.line.draw(night, time, this.inside);
    this.small.draw(night, time);
    this.marks.draw(night, time, this.inside);
    if (this.fallen) this.lieStill(night, time);
    if (this.fallen) this.renderer.render(this.scene, this.camera);
    else if (this.inside) this.throughHerEyes(girl);
    else this.fromAbove(girl, dt);
    if (!this.fallen) this.renderer.render(this.scene, this.camera);
  }

  fromAbove(girl, dt) {
    const wish = this.look || { x: girl.x + Math.sin(girl.facing) * 1.5, z: girl.z + Math.cos(girl.facing) * 1.2, up: 12.4, back: 9.4 };
    this.at ||= { ...wish };
    for (const k of Object.keys(wish)) this.at[k] += (wish[k] - this.at[k]) * (this.look ? 1 : Math.min(1, dt * 2.6));
    this.camera.position.set(this.at.x, this.at.up, this.at.z + this.at.back);
    this.camera.lookAt(this.at.x, 0.3, this.at.z);
  }

  throughHerEyes(girl) {
    const bob = Math.sin(girl.walked * 3.4) * 0.025, { yaw, pitch } = this.eye, near = Math.cos(pitch);
    this.camera.position.set(girl.x, 1.42 + bob, girl.z);
    this.camera.lookAt(girl.x + Math.sin(yaw) * near, 1.42 + bob + Math.sin(pitch), girl.z + Math.cos(yaw) * near);
  }

  // the end: Ida on the floor, the torch rolled away, and the one good look at Nan she ever gets
  fall(night) {
    const nan = night.over.nan || night.nans[0], turn = Math.atan2(night.girl.x - nan.x, night.girl.z - nan.z) || 0;
    this.chosen = this.inside;
    this.goInside(true);
    this.fallen = { nan, turn };
    this.nans.forEach((f, i) => { f.all.visible = night.nans[i] === nan; });
  }

  lieStill(night, time) {
    const { nan, turn } = this.fallen, s = Math.sin(turn), c = Math.cos(turn), figure = this.nans[night.nans.indexOf(nan)];
    figure.loom(turn, time);
    this.ida.all.visible = this.line.glow.visible = false;
    this.house.visible = false;
    this.scene.fog.near = 1.4;
    this.scene.fog.far = 6;
    this.camera.fov = 52;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(nan.x + s * 2.15 - c * 0.35, 1.2, nan.z + c * 2.15 + s * 0.35);
    this.camera.lookAt(nan.x - c * 0.62, 1.8, nan.z + s * 0.62);
    this.torch.lieOnTheFloor(nan.x + s * 1.5 + c * 0.7, nan.z + c * 1.5 - s * 0.7, nan, time);
  }

  // where the mouse points on the floor
  floorUnder(mx, my) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((mx / innerWidth) * 2 - 1, 1 - (my / innerHeight) * 2), this.camera);
    const t = (0.8 - ray.ray.origin.y) / ray.ray.direction.y;
    return ray.ray.at(t, new THREE.Vector3());
  }

  // where a place in the house falls on the screen; null when it is behind the eye
  onScreen(p, y = 1) {
    const v = new THREE.Vector3(p.x, y, p.z).project(this.camera);
    return v.z > 1 ? null : { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight };
  }
}
