// The torch: a wide beam to walk by, a hard narrow one that costs four times as much. She cannot see it, but she
// hates the heat on her face, the first few times.
import { apart, clearBetween } from '../thread/straight-lines.js';
import { holdsFor } from '../nan/what-she-has-learned.js';

export const BEAM = { wide: { half: 0.46, far: 9.5, drain: 0.34 }, hard: { half: 0.17, far: 13, drain: 1.5 } };
export const beamNow = (night) => (night.hard ? BEAM.hard : BEAM.wide);

export function burnTheTorch(night, want, dt) {
  if (want.toggle) night.lit = !night.lit && night.battery > 0;
  night.hard = night.lit && !!want.hard;
  if (night.lit) night.battery = Math.max(0, night.battery - beamNow(night).drain * night.kit.cells * dt);
  if (night.battery <= 0 && night.lit) {
    night.lit = false;
    night.tell('torch-dead');
  }
  for (const nan of night.nans) {
    nan.glare = night.hard && inTheBeam(night, nan) ? (nan.glare || 0) + dt : 0;
    if (nan.glare < 0.35 || nan.stopped > 0 || nan.mode === 'sewn' || nan.mode === 'waiting' || (nan.burnt || 0) > night.time) continue;
    nan.stopFor(3 * holdsFor(night, 'beam'), 'covering her face');
    nan.burnt = night.time + 7;
    night.count.beams++;
    night.learn('beam');
    night.tell('covers-her-face', { nan });
  }
}

export function inTheBeam(night, p) {
  if (!night.lit) return false;
  const { girl } = night, beam = beamNow(night), d = apart(girl, p);
  if (d > beam.far) return false;
  const off = Math.atan2(p.x - girl.x, p.z - girl.z) - girl.facing;
  return Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < beam.half + 0.25 / Math.max(d, 0.5) && clearBetween(girl, p, night.house.walls);
}
