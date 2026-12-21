// One night, start to finish: the only place the rules meet. No pictures and no sound in here, so a machine can
// walk it as easily as a person can.
import { buildAHouse } from '../house/build-a-house.js';
import { burnTheTorch } from '../light/the-torch-runs-down.js';
import { stringTheDoors, walkIntoThreads } from '../nan/black-threads-across-the-doors.js';
import { noticeStillness } from '../nan/she-feels-you-move.js';
import { Nan } from '../nan/she-only-walks-on-the-thread.js';
import { windIn } from '../nan/she-winds-you-in.js';
import { temperOf } from '../nan/six-tempers.js';
import { learn } from '../nan/what-she-has-learned.js';
import { newGirl, walkTheGirl } from '../play/the-girl-with-the-bobbin.js';
import { hideThings, searchTheDrawers } from '../play/search-the-drawers.js';
import { closeLoops } from '../thread/close-a-loop-behind-her.js';
import { Line } from '../thread/line-from-the-door-to-your-hand.js';
import { runPulse, pluck } from '../thread/pluck-to-see-her.js';
import { pushPin } from '../thread/pins-hold-a-corner.js';
import { pullTaut } from '../thread/pull-the-line-taut.js';
import { snip, tieOn } from '../thread/snip-and-tie-on.js';
import { apart } from '../thread/straight-lines.js';
import { seededChance } from './seeded-chance.js';
import { NAME_TAPES } from './thirty-six-name-tapes.js';
import { emptyKit } from './twelve-notions.js';

const BOBBIN = [38, 42, 46]; // metres, by the size of the house
const WAKES = 11;

export class Night {
  constructor(card, kit = emptyKit()) {
    const house = buildAHouse(card.plan), temper = temperOf(card.temper), chance = seededChance(card.plan * 13 + temper.name.length * 977);
    const size = Math.min(2, Math.floor((card.plan - 1) / 16));
    Object.assign(this, { card, kit, house, temper, chance, time: 0, over: null, news: [], trail: [] });
    this.girl = newGirl(house.inside);
    this.line = new Line({ x: 0.2, z: house.frontDoor.z - 0.5 });
    this.dropped = [];
    this.pins = [];
    this.bobbin = Math.round((BOBBIN[size] + kit.bobbin) * (temper.bobbin || 1));
    this.spent = 0;
    this.battery = 100;
    this.lit = true;
    this.pinsLeft = 3 + kit.pins;
    this.snips = 2 + kit.snips;
    this.thimbles = kit.thimbles;
    this.pluckRest = 0;
    this.stillness = 0;
    this.learned = { loop: 0, pin: 0, beam: 0, still: 0, snip: 0, ...card.knows };
    this.count = { loops: 0, pins: 0, beams: 0, snips: 0, plucks: 0, wires: 0, near: 0 };
    const first = card.firstTape ?? (card.plan * 7 + temper.name.length) % 36;
    this.tapes = Array.from({ length: card.tapes }, (_, i) => NAME_TAPES[(first + i * 5) % 36]);
    this.found = [];
    this.hidden = hideThings(house, this, chance);
    this.tapes = this.hidden.filter((h) => h.what === 'tape').map((h) => h.tape);
    this.wires = stringTheDoors(house, temper.wires || 0, chance);
    this.nans = Array.from({ length: temper.hands || 1 }, (_, i) => new Nan(i, WAKES + kit.late + i * 22));
  }

  tell(what, more = {}) {
    this.news.push({ what, time: this.time, ...more });
  }

  learn(trick) {
    learn(this, trick);
  }

  threadLeft() {
    return Math.max(0, this.bobbin - this.spent - (this.line?.length || 0));
  }

  // metres of thread between her hand and yours; null when there is no knowing
  gap(nan = this.nearestNan()) {
    return this.line && nan?.mode === 'line' ? this.line.length - nan.s : null;
  }

  nearestNan() {
    return [...this.nans].filter((n) => n.mode !== 'waiting').sort((a, b) => apart(a, this.girl) - apart(b, this.girl))[0];
  }

  // want: { x, z, run, facing, hold, hard, toggle, pluck, pin, snip }
  step(want, dt) {
    if (this.over) return;
    this.time += dt;
    const from = walkTheGirl(this, want, dt);
    windIn(this, dt);
    if (want.snip) this.line ? snip(this) : tieOn(this);
    if (want.pin) pushPin(this);
    if (want.pluck) pluck(this);
    this.payOut(from);
    burnTheTorch(this, want, dt);
    searchTheDrawers(this, want, dt);
    walkIntoThreads(this);
    noticeStillness(this, dt);
    for (const nan of this.nans) nan.step(this, dt);
    runPulse(this, dt);
    for (const d of this.dropped) d.age += dt;
    if (!this.trail.length || apart(this.trail.at(-1), this.girl) > 0.4) this.trail.push({ x: this.girl.x, z: this.girl.z });
    if (this.found.length === this.tapes.length && apart(this.girl, this.house.inside) < 0.75) this.end('out');
  }

  payOut(from) {
    const { line, girl, house } = this;
    if (!line) return;
    const hers = Math.max(-1, ...this.nans.filter((n) => n.mode === 'line').map((n) => n.s));
    pullTaut(line, girl, house.solids, hers);
    if (line.length > this.bobbin - this.spent && line.length > (this.lastLength || 0)) {
      Object.assign(girl, from, { gait: girl.stillFor > 0 ? 'still' : girl.gait });
      line.hand = { x: girl.x, z: girl.z };
      line.measure();
      if (!this.atTheEnd) this.tell('end-of-the-thread');
      this.atTheEnd = true;
    } else if (this.threadLeft() > 1) this.atTheEnd = false;
    this.lastLength = line.length;
    closeLoops(this);
  }

  touched(nan) {
    if (this.time < (this.spared || 0)) return;
    if (this.thimbles > 0) {
      this.thimbles--;
      this.spared = this.time + 3;
      nan.stopFor(3, 'fooled by the thimble');
      return this.tell('thimble');
    }
    this.end('sewn', nan);
  }

  end(how, nan) {
    this.over = { how, nan, time: this.time };
    this.tell(how === 'out' ? 'walked-out' : 'she-has-you');
  }
}
