// The scissors. Cut the line and she loses you, and you lose every metre of it. But thread was all that kept her
// to one path: until you tie on again she can walk anywhere.
import { Line } from './line-from-the-door-to-your-hand.js';

export function snip(night) {
  if (!night.line || night.snips < 1) return false;
  night.snips--;
  night.spent += night.line.length;
  night.dropped.push({ points: night.line.run().map((p) => ({ x: p.x, z: p.z })), age: 0 });
  night.line = null;
  night.pins = night.pins.filter((p) => p.old);
  for (const nan of night.nans) if (nan.mode === 'line') nan.dropLine(3.2);
  night.count.snips++;
  night.learn('snip');
  night.tell('snipped');
  return true;
}

export function tieOn(night) {
  if (night.line || night.threadLeft() < 4) return false;
  night.line = new Line(night.girl);
  night.tell('tied-on');
  return true;
}
