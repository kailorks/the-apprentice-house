// What is hidden where, and the slow business of getting it out while the thread gives you away.
import { apart } from '../thread/straight-lines.js';
import { inTheBeam } from '../light/the-torch-runs-down.js';

export const SEARCH_TAKES = 1.3;
export const FINDS = { tape: 'a name tape', bobbin: 'a spare bobbin, 12 m', cell: 'a torch cell', pins: 'two pins', snips: 'a pair of snips' };

export function hideThings(house, night, chance) {
  const from = house.floor.spread(house.inside), spots = chance.shuffle(house.things.filter((t) => t.reached)), used = new Set(), hidden = [];
  const hide = (what, list, extra) => {
    const t = list.find((s) => !hidden.some((h) => h.thing === s) && !(what === 'tape' && used.has(s.room)));
    if (!t) return;
    if (what === 'tape') used.add(t.room);
    hidden.push({ what, thing: t, x: t.front.x, z: t.front.z, seen: false, ...extra });
  };
  const twoWays = (t) => house.doors.filter((d) => d.a === t.room || d.b === t.room).length > 1;
  const deep = [...spots].filter((t) => t.room > 0 && twoWays(t) && from[house.floor.square(t.front)] < night.bobbin * 0.72).sort((a, b) => far(b) - far(a));
  function far(t) { return from[house.floor.square(t.front)] + ((t.id * 37) % 11); }
  night.tapes.forEach((tape, i) => hide('tape', i % 2 ? deep.slice(Math.floor(deep.length / 3)) : deep, { tape }));
  const extras = ['cell', 'pins', 'bobbin', 'cell', 'snips', ...Array(night.temper.spares || 0).fill('bobbin')];
  for (const what of extras) hide(what, spots);
  return hidden;
}

export function searchTheDrawers(night, want, dt) {
  const { girl } = night;
  for (const h of night.hidden) if (!h.seen && !h.taken && (inTheBeam(night, h) || apart(h, girl) < 1)) h.seen = true;
  const wire = night.wires.find((w) => w.whole && apart(w, girl) < 1.1);
  if (want.hold && wire) {
    night.unpicking = (night.unpicking || 0) + dt;
    if (night.unpicking > 0.9) {
      wire.whole = false;
      night.unpicking = 0;
      night.tell('wire-unpicked', { at: wire });
    }
    return;
  }
  night.unpicking = 0;
  const near = night.hidden.filter((h) => !h.taken && apart(h, girl) < 0.85).sort((a, b) => apart(a, girl) - apart(b, girl))[0];
  if (!want.hold || !near) return void (night.search = null);
  if (night.search?.of !== near) night.search = { of: near, t: 0 };
  night.search.t += dt;
  if (night.search.t < SEARCH_TAKES * night.kit.search) return;
  near.taken = true;
  night.search = null;
  take(night, near);
}

function take(night, h) {
  if (h.what === 'tape') night.found.push(h.tape);
  if (h.what === 'bobbin') night.bobbin += 12;
  if (h.what === 'cell') night.battery = Math.min(100, night.battery + 35);
  if (h.what === 'pins') night.pinsLeft += 2;
  if (h.what === 'snips') night.snips++;
  night.tell('found', { what: h.what, tape: h.tape, at: h });
}
