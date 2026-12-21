// Nan Bobbin. While there is a line she can stand nowhere else: her whole world is one number, metres from the door.
import { apart, clearBetween } from '../thread/straight-lines.js';
import { pinsPrick } from '../thread/pins-hold-a-corner.js';
import { howFastSheComes } from './she-feels-you-move.js';
import { gropeAbout } from './off-the-thread-she-roams.js';

export const ARMS_REACH = 1.5;
export const TOUCH = 0.62;

export class Nan {
  constructor(order, wakesAt) {
    Object.assign(this, { order, wakesAt, mode: 'waiting', s: 0, x: -0.9, z: 0, heading: 0, stopped: 0, why: '', startled: 0, reach: 0, rest: 0, walked: 0 });
  }

  step(night, dt) {
    this.startled = Math.max(0, this.startled - dt);
    this.rest = Math.max(0, this.rest - dt);
    const from = { x: this.x, z: this.z };
    if (this.mode === 'waiting') this.wait(night);
    else if (this.stopped > 0) this.stopped -= dt;
    else if (this.mode === 'sewn') this.unpick(night, dt);
    else if (this.mode === 'line') this.follow(night, dt);
    else gropeAbout(night, this, dt);
    const went = Math.hypot(this.x - from.x, this.z - from.z);
    this.walked += went;
    if (went > 0.002) this.heading = Math.atan2(this.x - from.x, this.z - from.z);
    if (this.mode === 'line' || this.mode === 'loose') this.reachOut(night, dt);
  }

  wait(night) {
    if (night.time < this.wakesAt) return;
    this.mode = 'line';
    this.s = 0;
    Object.assign(this, night.line ? { x: night.line.tied.x, z: night.line.tied.z } : { mode: 'loose', x: night.house.inside.x, z: night.house.inside.z });
    night.tell('takes-the-end', { nan: this });
  }

  follow(night, dt) {
    const { line } = night;
    if (!line) return this.dropLine(1);
    const to = Math.min(line.length, this.s + howFastSheComes(night, this) * dt);
    this.s = Math.min(pinsPrick(night, this, this.s, to), line.length);
    const p = line.placeAt(this.s);
    this.x = p.x;
    this.z = p.z;
  }

  sewIn(seconds, knot) {
    Object.assign(this, { mode: 'sewn', left: seconds, whole: seconds, knot, reach: 0 });
  }

  unpick(night, dt) {
    this.left -= dt;
    if (this.left > 0) return;
    this.mode = 'loose';
    this.seeks = 'line';
    night.tell('unpicked', { nan: this });
  }

  dropLine(pause) {
    this.mode = 'loose';
    this.seeks = null;
    this.reach = 0;
    this.stopFor(pause, 'holding a cut end');
  }

  stopFor(seconds, why) {
    if (seconds > this.stopped) Object.assign(this, { stopped: seconds, why, reach: 0 });
  }

  startle(seconds) {
    this.startled = Math.max(this.startled, seconds);
  }

  // she cannot see you, but her arms are long
  reachOut(night, dt) {
    const { girl } = night, d = apart(this, girl);
    if (d < TOUCH) return night.touched(this);
    if (this.stopped > 0) return;
    if (this.reach > 0) {
      this.reach -= dt;
      if (this.reach <= 0) {
        this.reach = 0;
        this.rest = 2.6;
        if (d < ARMS_REACH && clearBetween(this, girl, night.house.walls)) night.touched(this);
        else night.tell('missed', { by: d - ARMS_REACH });
      }
    } else if (this.rest <= 0 && d < ARMS_REACH + 0.5 && clearBetween(this, girl, night.house.walls)) {
      this.reach = 0.75;
      night.tell('reaching', { nan: this });
    }
  }
}
