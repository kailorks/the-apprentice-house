// A long hall from the front door, rooms either side, and sometimes a back passage the girls used so as not to be seen.
import { KINDS } from './fourteen-kinds-of-room.js';

const NARROW = 4.3;

export function cutTheFloor(chance, size) {
  const width = [20, 23, 26][size], hall = 2.2, back = chance() < 0.45 ? 1.7 : 0;
  const upper = chance.between(5.4, 6.6), lower = chance.between(5.4, 6.6), depth = upper + hall + lower + back;
  const rooms = [{ kind: 'hall', x0: 0, z0: upper + back, x1: width, z1: upper + back + hall }];
  if (back) rooms.push({ kind: 'hall', name: 'The Back Passage', passage: true, x0: 0, z0: 0, x1: width, z1: back });
  const kinds = chance.shuffle(KINDS);
  for (const [z0, z1] of [[back, back + upper], [back + upper + hall, depth]]) {
    for (const [x0, x1] of cutARow(chance, width)) rooms.push({ kind: kinds.pop() || chance.pick(KINDS), x0, x1, z0, z1 });
  }
  rooms.forEach((r, id) => Object.assign(r, { id, x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 }));
  return { width, depth, rooms };
}

function cutARow(chance, width) {
  const n = Math.min(Math.floor(width / NARROW), chance.whole(3, width > 22 ? 5 : 4)), weights = Array.from({ length: n }, () => chance.between(1, 1.7));
  const spare = width - n * NARROW, sum = weights.reduce((a, b) => a + b);
  let x = 0;
  return weights.map((w, i) => {
    const from = x;
    x = i === n - 1 ? width : x + NARROW + (spare * w) / sum;
    return [from, x];
  });
}

export const roomAt = (house, p) => house.rooms.find((r) => p.x >= r.x0 && p.x < r.x1 && p.z >= r.z0 && p.z < r.z1) || house.rooms[0];
