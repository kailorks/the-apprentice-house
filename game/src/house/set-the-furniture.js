// Stands the furniture where people left it: backs to the walls, doorways kept clear, and nothing that shuts a room off.
import { FOOTPRINT } from './footprints.js';
import { ROOMS } from './fourteen-kinds-of-room.js';
import { THICK } from './raise-the-walls.js';

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // the way a thing faces when its back is to the south, west, north, east

export function setTheFurniture(chance, house, doors, frontDoor) {
  const things = [];
  for (const room of house.rooms) {
    const ways = [...doors.filter((d) => d.a === room.id || d.b === room.id), ...(room.id === 0 ? [frontDoor] : [])];
    const wants = (list) => list.flatMap((w) => {
      const [type, n] = w.split(' ');
      return Array(Number(n) || 1).fill(type);
    });
    if (room.passage) {
      for (const type of ['trunk', 'basket']) againstAWall(chance, room, ways, things, type);
      continue;
    }
    inTheOpen(chance, room, ways, things, wants(ROOMS[room.kind].mid));
    for (const type of wants(ROOMS[room.kind].wall)) againstAWall(chance, room, ways, things, type);
  }
  things.forEach((t, id) => { t.id = id; });
  return things;
}

function stand(room, type, x, z, facing) {
  const [w, d, h, keeps] = FOOTPRINT[type], [fx, fz] = SIDES[facing], turned = facing % 2 === 1, hw = (turned ? d : w) / 2, hd = (turned ? w : d) / 2;
  return { type, room: room.id, x, z, facing, h, keeps: !!keeps, x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd, front: { x: x + fx * (d / 2 + 0.42), z: z + fz * (d / 2 + 0.42) } };
}

const inWayOf = (t, ways, room) => ways.some((d) => {
  const reach = 1.05, x0 = d.x - (d.upright ? reach : 0.75), x1 = d.x + (d.upright ? reach : 0.75), z0 = d.z - (d.upright ? 0.75 : reach), z1 = d.z + (d.upright ? 0.75 : reach);
  return t.x1 > Math.max(x0, room.x0) && t.x0 < Math.min(x1, room.x1) && t.z1 > z0 && t.z0 < z1;
});
const tooClose = (t, others, gap) => others.some((o) => t.x1 + gap > o.x0 && t.x0 - gap < o.x1 && t.z1 + gap > o.z0 && t.z0 - gap < o.z1);

function againstAWall(chance, room, ways, things, type) {
  const [w, d] = FOOTPRINT[type], pad = THICK / 2 + 0.03;
  for (let tries = 0; tries < 26; tries++) {
    const facing = chance.whole(0, 3), along = facing % 2 ? [room.z0, room.z1] : [room.x0, room.x1];
    if (along[1] - along[0] < w + pad * 2 + 0.1) continue;
    const u = chance.between(along[0] + pad + w / 2, along[1] - pad - w / 2);
    const [x, z] = [[u, room.z1 - pad - d / 2], [room.x0 + pad + d / 2, u], [u, room.z0 + pad + d / 2], [room.x1 - pad - d / 2, u]][facing];
    const t = stand(room, type, x, z, facing), mates = things.filter((o) => o.room === room.id);
    if (inWayOf(t, ways, room) || tooClose(t, mates.filter((o) => !o.mid), 0.08) || tooClose(t, mates.filter((o) => o.mid), 0.95)) continue;
    if (room.kind === 'hall' && d > 0.6) continue;
    return things.push(t);
  }
}

function inTheOpen(chance, room, ways, things, types) {
  if (!types.length) return;
  const long = room.x1 - room.x0 > room.z1 - room.z0, [w, d] = FOOTPRINT[types[0]], n = types.length;
  const across = types[0] === 'pew' || types[0] === 'sheetline' ? 1 : Math.min(n, Math.max(1, Math.floor((room.x1 - room.x0 - 1.6) / (w + 1)))), down = Math.ceil(n / across);
  types.forEach((type, k) => {
    const col = k % across, row = Math.floor(k / across), stepX = (room.x1 - room.x0) / (across + 1), stepZ = (room.z1 - room.z0) / (down + 1);
    const jitter = type === 'form' || type === 'dustsheet' ? 0.35 : 0.08;
    const t = stand(room, type, room.x0 + stepX * (col + 1) + chance.between(-jitter, jitter), room.z0 + stepZ * (row + 1) + chance.between(-jitter, jitter), n === 1 && !long && w > 2 && room.x1 - room.x0 < 5 ? 1 : 0);
    t.mid = true;
    if (t.x0 < room.x0 + 0.9 || t.x1 > room.x1 - 0.9 || t.z0 < room.z0 + 0.8 || t.z1 > room.z1 - 0.8) return;
    if (inWayOf(t, ways, room) || tooClose(t, things.filter((o) => o.room === room.id), 0.75)) return;
    things.push(t);
  });
}
