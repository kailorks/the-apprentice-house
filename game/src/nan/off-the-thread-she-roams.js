// With no line to hold she listens instead, and goes straight through the rooms towards the last step she heard.
import { apart } from '../thread/straight-lines.js';
import { holdsFor } from './what-she-has-learned.js';

const HEARS = { still: 0, walking: 8, running: 15 };
const PACE = { hunting: 2.05, groping: 0.8, back: 1.5 };

export function gropeAbout(night, nan, dt) {
  const { girl, house, line } = night;
  if (line) {
    const near = line.nearest(nan);
    if (near.d < 0.3) {
      Object.assign(nan, { mode: 'line', s: near.s, goal: null, way: null });
      return night.tell('has-the-line', { nan });
    }
    nan.goal = near;
    nan.pace = PACE.back;
  } else if (apart(nan, girl) < HEARS[girl.gait] / Math.sqrt(holdsFor(night, 'snip'))) {
    nan.goal = { x: girl.x, z: girl.z };
    nan.pace = PACE.hunting;
  } else if (!nan.goal || apart(nan, nan.goal) < 0.5) {
    const room = night.chance.pick(house.rooms);
    nan.goal = { x: room.x, z: room.z };
    nan.pace = PACE.groping;
  }
  nan.think = (nan.think || 0) - dt;
  if (!nan.way || nan.think <= 0) {
    nan.way = house.floor.way(nan, nan.goal) || [];
    nan.think = 0.45;
  }
  while (nan.way.length && apart(nan, nan.way[0]) < 0.25) nan.way.shift();
  const next = nan.way[0];
  if (!next) return void (nan.goal = null);
  const d = apart(nan, next), go = Math.min(d, nan.pace * dt);
  nan.x += ((next.x - nan.x) / d) * go;
  nan.z += ((next.z - nan.z) / d) * go;
}
