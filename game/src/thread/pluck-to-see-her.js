// Pluck the line and a pulse runs down it: for a moment the whole thread shows red through the dark, and so does
// whoever has hold of it. She feels the pluck too.
export const PULSE_SPEED = 16;

export function pluck(night) {
  if (!night.line || night.pluckRest > 0) return false;
  night.pluckRest = 3;
  night.pulse = { s: night.line.length, speed: PULSE_SPEED, shown: 3.2 };
  for (const nan of night.nans) if (nan.mode === 'line') nan.startle(1.6);
  night.count.plucks++;
  night.tell('plucked');
  return true;
}

export function runPulse(night, dt) {
  night.pluckRest = Math.max(0, night.pluckRest - dt);
  if (!night.pulse) return;
  night.pulse.s -= night.pulse.speed * dt;
  night.pulse.shown -= dt;
  if (night.pulse.shown <= 0) night.pulse = null;
}
