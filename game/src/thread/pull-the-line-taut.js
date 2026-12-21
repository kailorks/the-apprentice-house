// The bobbin keeps the thread taut, so it hugs corners and cuts across open floor. Only going round a wall, a table
// or a pin makes a real loop. The part Nan has already passed is hers and never moves.
import { apart, clearBetween } from './straight-lines.js';

const OFF_THE_WALL = 0.07;

export function pullTaut(line, hand, solids, hersUpTo) {
  const t = line.turns, last = t.at(-1);
  if (!clearBetween(last, hand, solids, OFF_THE_WALL)) t.push({ ...line.hand });
  line.hand = { x: hand.x, z: hand.z };
  line.measure();
  for (let i = t.length - 1; i > 0 && i > t.length - 9; i--) {
    const bend = t[i];
    if (bend.held || line.at[i] <= hersUpTo) continue;
    const hers = line.at[i - 1] < hersUpTo, before = hers ? line.placeAt(hersUpTo) : t[i - 1], after = i < t.length - 1 ? t[i + 1] : line.hand;
    if (clearBetween(before, after, solids, OFF_THE_WALL)) {
      if (hers) t[i] = { x: before.x, z: before.z, held: true };
      else t.splice(i, 1);
      line.measure();
      continue;
    }
    slideTowardsStraight(bend, before, after, solids);
  }
  line.measure();
}

function slideTowardsStraight(bend, a, b, solids) {
  const len = apart(a, b) || 1, u = Math.max(0, Math.min(1, ((bend.x - a.x) * (b.x - a.x) + (bend.z - a.z) * (b.z - a.z)) / (len * len)));
  const goal = { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u };
  for (const step of [0.5, 0.2, 0.06]) {
    const tried = { x: bend.x + (goal.x - bend.x) * step, z: bend.z + (goal.z - bend.z) * step };
    if (clearBetween(a, tried, solids, OFF_THE_WALL) && clearBetween(tried, b, solids, OFF_THE_WALL)) {
      bend.x = tried.x;
      bend.z = tried.z;
      return;
    }
  }
}
