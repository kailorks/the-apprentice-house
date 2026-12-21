// Prints a floor plan in letters.   node tools/look-at-a-plan.mjs 7
import { buildAHouse, PLANS } from '../game/src/house/build-a-house.js';

const only = Number(process.argv[2]);
if (only) {
  const h = buildAHouse(only);
  for (let j = 0; j < h.floor.h; j++) console.log(Array.from({ length: h.floor.w }, (_, i) => (h.floor.open[j * h.floor.w + i] ? '.' : '#')).join(''));
  for (const r of h.rooms) console.log(r.id, r.kind, r.x0.toFixed(1), r.z0.toFixed(1), r.x1.toFixed(1), r.z1.toFixed(1), h.things.filter((t) => t.room === r.id).map((t) => t.type + (t.reached ? '*' : '')).join(' '));
}
const t = Date.now(), all = Array.from({ length: PLANS }, (_, i) => buildAHouse(i + 1));
console.log(PLANS, 'plans in', Date.now() - t, 'ms; rooms', all.reduce((n, h) => n + h.rooms.length, 0), 'doors', all.reduce((n, h) => n + h.doors.length, 0), 'things', all.reduce((n, h) => n + h.things.length, 0), 'ways round, fewest', Math.min(...all.map((h) => h.doors.length - h.rooms.length + 1)));
