// A dressmaker's pin does two jobs: it holds the thread to the floor so a loop can stand in an open room, and Nan
// stops to draw it out when her fingers find it.
import { holdsFor } from '../nan/what-she-has-learned.js';

export function pushPin(night) {
  const { line, girl } = night;
  if (!line || night.pinsLeft < 1) return false;
  night.pinsLeft--;
  const place = { x: girl.x, z: girl.z, held: true, pin: true };
  line.turns.push(place);
  line.measure();
  night.pins.push(place);
  night.count.pins++;
  night.tell('pinned', { at: place });
  return true;
}

export function pinsPrick(night, nan, from, to) {
  const { line } = night;
  for (let i = 1; i < line.turns.length; i++) {
    const v = line.turns[i];
    if (!v.pin || v.drawn || line.at[i] < from || line.at[i] > to + 0.01) continue;
    v.drawn = true;
    nan.stopFor(4.5 * holdsFor(night, 'pin'), 'pricked');
    night.learn('pin');
    night.tell('pricked', { at: v });
    return line.at[i];
  }
  return to;
}
