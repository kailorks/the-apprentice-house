// Step over your own line and the loop you walked drops off the bobbin. If Nan is inside it she is sewn in.
// If she is not, the loop just winds back in, and there is less thread between her and you.
import { holdsFor } from '../nan/what-she-has-learned.js';

export const UNDERFOOT = 0.34;
export const SMALLEST_LOOP = 3;

export function lineUnderfoot(line, hand) {
  return line.length > SMALLEST_LOOP ? line.nearest(hand, line.length - SMALLEST_LOOP) : { d: Infinity, s: 0 };
}

export const secondsSewnIn = (metres, night) => Math.min(9 + metres * 0.8, 26) * holdsFor(night, 'loop') * (night.temper.unpicks || 1);

export function closeLoops(night) {
  const { line, girl } = night;
  if (!line) return;
  const under = lineUnderfoot(line, girl);
  if (under.d > UNDERFOOT) return;
  const metres = line.length - under.s, loop = line.piece(under.s, line.length);
  const caught = night.nans.filter((n) => n.mode === 'line' && n.s > under.s + 0.15);
  line.cutBackTo(under.s);
  if (!caught.length) return night.tell('loop-wound-in', { metres });
  night.spent += metres;
  const seconds = secondsSewnIn(metres, night);
  night.dropped.push({ points: loop, age: 0, knot: true });
  for (const nan of caught) nan.sewIn(seconds, loop[0]);
  night.count.loops++;
  night.learn('loop');
  night.tell('sewn-in', { metres, seconds, at: loop[0] });
}
