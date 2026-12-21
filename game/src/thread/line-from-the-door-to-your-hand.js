// The red thread: tied at one end, in the girl's hand at the other. It is her way back, and the only floor Nan has.
import { apart, between, nearestOn } from './straight-lines.js';

export class Line {
  constructor(anchor) {
    this.tied = { x: anchor.x, z: anchor.z };
    this.turns = [{ ...this.tied, held: true }]; // every place the thread bends; held ones never pull straight
    this.hand = { ...this.tied };
    this.measure();
  }

  measure() {
    this.at = [0];
    for (let i = 1; i < this.turns.length; i++) this.at.push(this.at[i - 1] + apart(this.turns[i - 1], this.turns[i]));
    this.length = this.at.at(-1) + apart(this.turns.at(-1), this.hand);
  }

  // the whole run of points, door first, hand last
  run() {
    return [...this.turns, this.hand];
  }

  // the place on the floor `s` metres of thread from the tied end
  placeAt(s) {
    const n = this.turns.length;
    let i = 0;
    while (i < n - 1 && this.at[i + 1] < s) i++;
    const a = this.turns[i], b = i < n - 1 ? this.turns[i + 1] : this.hand, len = apart(a, b);
    return { ...between(a, b, len ? Math.max(0, Math.min(1, (s - this.at[i]) / len)) : 0), i };
  }

  // the nearest piece of thread to a point: how far off it is and how many metres along
  nearest(p, upTo = Infinity) {
    let best = { d: Infinity, s: 0 };
    const pts = this.run();
    for (let i = 0; i < pts.length - 1; i++) {
      if (this.at[i] > upTo) break;
      const n = nearestOn(pts[i], pts[i + 1], p), s = this.at[i] + n.t * apart(pts[i], pts[i + 1]);
      if (n.d < best.d && s <= upTo) best = { ...n, s, i };
    }
    return best;
  }

  // the bends between two lengths, with the exact places at both ends
  piece(from, to) {
    const out = [this.placeAt(from)];
    this.turns.forEach((v, i) => { if (this.at[i] > from && this.at[i] < to) out.push({ x: v.x, z: v.z }); });
    out.push(this.placeAt(to));
    return out;
  }

  // everything past `s` comes off the line
  cutBackTo(s) {
    const end = this.placeAt(s);
    this.turns = this.turns.filter((_, i) => i === 0 || this.at[i] < s - 0.02);
    this.turns.push({ x: end.x, z: end.z });
    this.measure();
  }
}
