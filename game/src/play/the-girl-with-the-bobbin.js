// Ida Marl. She walks, she runs until her breath goes, and the bobbin in her hand decides how far.
import { keepOut } from '../thread/straight-lines.js';

export const WALK = 1.95, RUN = 3.25, BODY = 0.27, BREATH = 4.5;

export function newGirl(at) {
  return { x: at.x, z: at.z, facing: Math.PI / 2, gait: 'still', stillFor: 0, breath: BREATH, winded: false, walked: 0 };
}

export function walkTheGirl(night, want, dt) {
  const { girl } = night, push = Math.min(1, Math.hypot(want.x, want.z)), busy = night.search || night.unpicking;
  girl.facing = want.facing ?? girl.facing;
  if (girl.breath <= 0) girl.winded = true;
  else if (girl.breath > BREATH * 0.4) girl.winded = false;
  const runs = want.run && push > 0.2 && !girl.winded && !busy, from = { x: girl.x, z: girl.z };
  girl.breath = Math.max(0, Math.min(BREATH * night.kit.breath, girl.breath + (runs ? -dt : dt * 0.6)));
  if (push > 0.05 && !busy) {
    const speed = (runs ? RUN : WALK) * push;
    girl.x += (want.x / Math.hypot(want.x, want.z)) * speed * dt;
    girl.z += (want.z / Math.hypot(want.x, want.z)) * speed * dt;
    keepOut(girl, BODY, night.house.solids);
  }
  const went = Math.hypot(girl.x - from.x, girl.z - from.z);
  girl.walked += went;
  girl.gait = went < 0.25 * dt ? 'still' : runs ? (night.kit.softSoles ? 'walking' : 'running') : 'walking';
  girl.stillFor = girl.gait === 'still' ? girl.stillFor + dt : 0;
  return from;
}
