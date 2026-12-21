// In her winding temper she takes up the slack now and then: a hard pull, and you are a stride nearer.
import { keepOut } from '../thread/straight-lines.js';

export function windIn(night, dt) {
  const every = night.temper.winds, nan = night.nans[0];
  if (!every || !night.line || nan.mode !== 'line' || nan.stopped > 0) return;
  night.windsIn = (night.windsIn ?? every) - dt;
  if (night.windsIn < 0) {
    night.windsIn = every;
    night.pull = 0.45;
    night.tell('wound-in');
  }
  if (!(night.pull > 0)) return;
  night.pull -= dt;
  const { girl, line } = night, to = line.turns.at(-1), d = Math.hypot(to.x - girl.x, to.z - girl.z) || 1;
  if (d < 0.6) return;
  girl.x += ((to.x - girl.x) / d) * 2.6 * dt;
  girl.z += ((to.z - girl.z) / d) * 2.6 * dt;
  keepOut(girl, 0.27, night.house.solids);
}
