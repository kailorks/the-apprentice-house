// Builds the floor you walk: boards, papered walls, wainscot, furniture and moonlight. Seen from above the walls are
// cut at the shoulder; seen from Ida's eyes they stand to the ceiling.
import * as THREE from '../../vendor/three.module.min.js';
import { ROOMS } from '../house/fourteen-kinds-of-room.js';
import { THICK } from '../house/raise-the-walls.js';
import { seededChance } from '../night/seeded-chance.js';
import { Bench } from './carpenter.js';
import { floorOf } from './floors-worn-by-feet.js';
import { MAKERS } from './furniture-left-behind.js';
import { boarding, wallpaper } from './wallpaper-nobody-has-changed.js';
import { moonlight } from './moonlight-through-the-blinds.js';

const TURN = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];
export const CUT = 1.2, FULL = 2.75;

export function raiseTheHouse(house) {
  const all = new THREE.Group(), walls = new THREE.Group(), above = new THREE.Group();
  for (const r of house.rooms) all.add(layFloor(r));
  walls.add(wallBoxes(house), papered(house), doorframes(house));
  walls.scale.y = CUT;
  all.add(walls);
  const bench = new Bench(), chance = seededChance(house.plan + 400);
  for (const t of house.things) {
    t.turn = TURN[t.facing];
    bench.at(t.x, t.z, t.turn);
    MAKERS[t.type](bench, t, chance);
  }
  all.add(bench.finish(), moonlight(house, chance));
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(house.width, house.depth), new THREE.MeshStandardMaterial({ color: '#3a3b3a', roughness: 1 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(house.width / 2, FULL, house.depth / 2);
  above.add(ceiling, lintels(house));
  above.visible = false;
  all.add(above);
  all.showFromInside = (inside) => {
    walls.scale.y = inside ? FULL : CUT;
    above.visible = inside;
  };
  return all;
}

function layFloor(r) {
  const w = r.x1 - r.x0, d = r.z1 - r.z0, g = new THREE.PlaneGeometry(w, d), kind = ROOMS[r.kind].floor;
  g.rotateX(-Math.PI / 2);
  const { uv, position } = g.attributes, turned = r.kind === 'hall';
  for (let i = 0; i < uv.count; i++) {
    const x = (position.getX(i) + r.x) / 2.4, z = (position.getZ(i) + r.z) / 2.4;
    uv.setXY(i, turned ? z : x, turned ? x : z);
  }
  const floor = new THREE.Mesh(g, floorOf(kind));
  floor.position.set(r.x, 0, r.z);
  floor.receiveShadow = true;
  if (kind === 'runner' && !r.passage) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.4, 1), floorOf('carpet'));
    strip.rotation.x = -Math.PI / 2;
    strip.position.y = 0.012;
    strip.receiveShadow = true;
    floor.add(strip);
  }
  return floor;
}

function wallBoxes(house) {
  const shown = house.walls.filter((w) => !w.unseen), box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const side = new THREE.MeshStandardMaterial({ color: '#3a3d3e', roughness: 1 }), top = new THREE.MeshBasicMaterial({ color: '#1a222a' });
  const mesh = new THREE.InstancedMesh(box, [side, side, top, side, side, side], shown.length), m = new THREE.Matrix4();
  shown.forEach((w, i) => mesh.setMatrixAt(i, m.makeScale(w.x1 - w.x0, 1, w.z1 - w.z0).setPosition((w.x0 + w.x1) / 2, 0, (w.z0 + w.z1) / 2)));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

// each room keeps its own paper, with a dark dado below it
function papered(house) {
  const paperSide = pile(), woodSide = pile(), off = THICK / 2 + 0.004, tint = new THREE.Color();
  const panel = ({ p, n, c, uv }, x0, z0, x1, z1, nx, nz, y0, y1, colour) => {
    tint.set(colour);
    const a = [x0, y0, z0], b = [x1, y0, z1], d = [x1, y1, z1], e = [x0, y1, z0];
    for (const v of [a, b, d, a, d, e]) {
      p.push(...v);
      n.push(nx, 0, nz);
      c.push(tint.r, tint.g, tint.b);
      uv.push((nx ? v[2] : v[0]) / 2, (v[1] * FULL) / 2.2);
    }
  };
  for (const r of house.rooms) for (const w of house.walls) {
    if (w.unseen) continue;
    const flat = w.x1 - w.x0 > w.z1 - w.z0, sides = flat ? [[r.z0, 1], [r.z1, -1]] : [[r.x0, 1], [r.x1, -1]];
    for (const [line, into] of sides) {
      if (flat ? !(w.z0 < line && w.z1 > line) : !(w.x0 < line && w.x1 > line)) continue;
      const lo = flat ? Math.max(r.x0, w.x0) : Math.max(r.z0, w.z0), hi = flat ? Math.min(r.x1, w.x1) : Math.min(r.z1, w.z1);
      if (hi - lo < 0.02) continue;
      const at = line + into * off, lit = new THREE.Color(ROOMS[r.kind].paper).multiplyScalar(3.1).getStyle();
      const put = (side, y0, y1, col) => (flat ? panel(side, lo, at, hi, at, 0, into, y0, y1, col) : panel(side, at, lo, at, hi, into, 0, y0, y1, col));
      put(woodSide, 0, 0.34, '#6a523c');
      put(woodSide, 0.34, 0.36, '#a58c66');
      put(paperSide, 0.36, 1, lit);
    }
  }
  const all = new THREE.Group();
  for (const [side, map] of [[paperSide, wallpaper()], [woodSide, boarding()]]) {
    const g = new THREE.BufferGeometry();
    for (const [name, list, size] of [['position', side.p, 3], ['normal', side.n, 3], ['color', side.c, 3], ['uv', side.uv, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
    const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }));
    mesh.receiveShadow = true;
    all.add(mesh);
  }
  return all;
}

const pile = () => ({ p: [], n: [], c: [], uv: [] });

// the wall over each door, only there when you are standing under it
function lintels(house) {
  const bench = new Bench();
  for (const d of [...house.doors, house.frontDoor]) {
    bench.at(d.x, d.z, d.upright ? Math.PI / 2 : 0);
    bench.box('plaster', 0, 2.45, 0, 1.2, 0.62, THICK, { shade: 0.5 });
    bench.box('palewood', 0, 2.12, 0, 1.28, 0.08, 0.25, { shade: 0.8 });
  }
  return bench.finish();
}

// as tall as the walls, whichever way you look
function doorframes(house) {
  const bench = new Bench();
  for (const d of [...house.doors, house.frontDoor]) {
    bench.at(d.x, d.z, d.upright ? Math.PI / 2 : 0);
    for (const x of [-0.6, 0.6]) bench.box('palewood', x, 0.505, 0, 0.07, 1.01, 0.25, { shade: 0.8 });
    bench.box('darkwood', 0, 0.012, 0, 1.15, 0.02, 0.2);
  }
  bench.at(house.frontDoor.x, house.frontDoor.z, Math.PI / 2);
  bench.box('darkwood', 0, 0.5, -0.06, 1.1, 1, 0.06);
  bench.ball('brass', 0.42, 0.42, 0.02, 0.09, 0.05);
  return bench.finish();
}
