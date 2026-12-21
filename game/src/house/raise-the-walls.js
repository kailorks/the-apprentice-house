// Turns rooms and doors into the upright boxes that stop light, girls and thread alike.
import { DOORWAY } from './doors-that-make-loops.js';

export const THICK = 0.18;

export function raiseTheWalls({ width, depth, rooms }, doors, frontDoor) {
  const lines = new Map();
  const add = (upright, line, from, to) => {
    const key = `${upright}:${line.toFixed(2)}`;
    if (!lines.has(key)) lines.set(key, { upright, line, runs: [] });
    lines.get(key).runs.push([from, to]);
  };
  for (const r of rooms) {
    add(true, r.x0, r.z0, r.z1);
    add(true, r.x1, r.z0, r.z1);
    add(false, r.z0, r.x0, r.x1);
    add(false, r.z1, r.x0, r.x1);
  }
  const walls = [];
  for (const { upright, line, runs } of lines.values()) {
    const gaps = doors.filter((d) => d.upright === upright && Math.abs(d.line - line) < 0.01).map((d) => (upright ? d.z : d.x));
    if (upright && line === 0) gaps.push(frontDoor.z);
    for (const [from, to] of joined(runs)) {
      let start = from;
      for (const g of gaps.filter((v) => v > from && v < to).sort((a, b) => a - b)) {
        walls.push(box(upright, line, start, g - DOORWAY / 2));
        start = g + DOORWAY / 2;
      }
      walls.push(box(upright, line, start, to));
    }
  }
  const outer = 3;
  walls.push({ x0: -outer, x1: -THICK / 2 - 0.02, z0: -1, z1: depth + 1, unseen: true });
  return walls.filter((w) => w.x1 - w.x0 > 0.01 && w.z1 - w.z0 > 0.01).map((w) => ({ ...w, wall: true, outer: w.unseen || w.x0 < 0 || w.z0 < 0 || w.x1 > width || w.z1 > depth }));
}

function joined(runs) {
  const out = [];
  for (const [from, to] of runs.sort((a, b) => a[0] - b[0])) {
    const last = out.at(-1);
    if (last && from <= last[1] + 0.01) last[1] = Math.max(last[1], to);
    else out.push([from, to]);
  }
  return out;
}

const box = (upright, line, from, to) => (upright
  ? { x0: line - THICK / 2, x1: line + THICK / 2, z0: from - THICK / 2, z1: to + (to % 1 ? 0 : 0) }
  : { x0: from - THICK / 2, x1: to, z0: line - THICK / 2, z1: line + THICK / 2 });
