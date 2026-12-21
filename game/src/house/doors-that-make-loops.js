// Doors between neighbours. Every room can be reached, and at least four ways round are left open: with no way round
// there would be no loop to close behind her.
export const DOORWAY = 1.15;
const FROM_THE_CORNER = 0.75;

export function hangTheDoors(chance, rooms) {
  const could = [];
  for (const a of rooms) for (const b of rooms) if (a.id < b.id) {
    const wall = sharedWall(a, b);
    if (wall && wall.to - wall.from >= DOORWAY + FROM_THE_CORNER * 2) could.push({ a: a.id, b: b.id, ...wall });
  }
  const group = rooms.map((r) => r.id), root = (i) => (group[i] === i ? i : (group[i] = root(group[i]))), doors = [], spare = [];
  for (const d of chance.shuffle(could)) {
    if (root(d.a) === root(d.b)) spare.push(d);
    else {
      group[root(d.a)] = root(d.b);
      doors.push(d);
    }
  }
  const wanted = Math.max(4, Math.round(spare.length * chance.between(0.5, 0.75)));
  doors.push(...spare.splice(0, wanted));
  giveEveryRoomASecondDoor(rooms, doors, spare);
  for (const d of doors) {
    const at = chance.between(d.from + FROM_THE_CORNER + DOORWAY / 2, d.to - FROM_THE_CORNER - DOORWAY / 2);
    Object.assign(d, d.upright ? { x: d.line, z: at } : { x: at, z: d.line });
  }
  return doors;
}

// a room with one door is a trap with no answer, so no room has only one if there is a neighbour to open it to
function giveEveryRoomASecondDoor(rooms, doors, spare) {
  const ways = (r) => doors.filter((d) => d.a === r.id || d.b === r.id);
  for (const r of rooms) {
    if (ways(r).length >= 2) continue;
    const middle = (d) => (d.from + d.to) / 2, first = ways(r)[0];
    const more = spare.filter((d) => d.a === r.id || d.b === r.id).sort((a, b) => Math.abs(middle(b) - middle(first)) - Math.abs(middle(a) - middle(first)))[0];
    if (more) doors.push(...spare.splice(spare.indexOf(more), 1));
  }
}

function sharedWall(a, b) {
  for (const [p, q] of [[a, b], [b, a]]) {
    if (Math.abs(p.x1 - q.x0) < 0.01) {
      const from = Math.max(a.z0, b.z0), to = Math.min(a.z1, b.z1);
      if (to > from) return { upright: true, line: p.x1, from, to };
    }
    if (Math.abs(p.z1 - q.z0) < 0.01) {
      const from = Math.max(a.x0, b.x0), to = Math.min(a.x1, b.x1);
      if (to > from) return { upright: false, line: p.z1, from, to };
    }
  }
  return null;
}
