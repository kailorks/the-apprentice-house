// The walker: goes for the nearest name tape, keeps out of arm's reach, steps over the line behind her when it can,
// and cuts the thread only when there is nothing else. It plays by the same step() a person does.
import { Night } from '../game/src/night/a-night-in-the-house.js';
import { seededChance } from '../game/src/night/seeded-chance.js';
import { apart, clearBetween } from '../game/src/thread/straight-lines.js';

const DT = 1 / 30, LONGEST = 420, MOST_TRIES = 60;

export function walkOut(card, talk = false) {
  let last;
  for (let tries = 1; tries <= MOST_TRIES; tries++) {
    last = oneTry(card, tries, talk);
    if (last.out) return { ...last, tries };
  }
  return { ...last, tries: MOST_TRIES };
}

function oneTry(card, tries, talk) {
  const night = new Night(card), luck = seededChance(tries * 31 + card.plan), shy = luck.between(1.7, 3.7), runsAt = luck.between(2, 8), whim = night.hidden.map(() => (tries < 4 ? 0 : luck.between(0, tries < 9 ? 14 : 45)));
  const pinsWhen = luck.pick([0, 3.5, 5, 7]), freezes = luck() < 0.6, tiesOnWith = tries % 2 ? 8 : 25;
  let way = [], think = 0, closest = 99, stuck = 0, pinned = 0;
  const say = (...a) => talk && console.log(`${tries}: ${night.time.toFixed(1)}`, ...a);
  while (!night.over && night.time < LONGEST) {
    const { girl, house } = night, nans = night.nans.filter((n) => n.mode !== 'waiting'), near = night.nearestNan(), d = near ? apart(near, girl) : 99;
    closest = Math.min(closest, d);
    const left = night.hidden.filter((h) => h.what === 'tape' && !h.taken), want = { x: 0, z: 0, facing: girl.facing };
    think -= DT;
    if (think <= 0) {
      think = 0.25;
      const dread = fear(house.floor, nans, shy), dist = house.floor.spread(girl, dread);
      const goals = left.length ? left : [house.inside];
      goals.sort((a, b) => dist[house.floor.square(a)] + (whim[night.hidden.indexOf(a)] || 0) - dist[house.floor.square(b)] - (whim[night.hidden.indexOf(b)] || 0));
      const useful = night.hidden.filter((h) => !h.taken && h.seen && h.what !== 'tape' && apart(h, girl) < 2.5 && d > 7)[0];
      way = house.floor.way(girl, useful || goals[0], dread) || [];
      stuck = night.atTheEnd ? stuck + 1 : 0;
    }
    while (way.length > 1 && apart(girl, way[0]) < 0.3) way.shift();
    const next = way[0], here = night.hidden.find((h) => !h.taken && apart(h, girl) < 0.7 && (h.what === 'tape' || d > 7));
    const wire = night.wires.find((w) => w.whole && apart(w, girl) < 1);
    if (wire && d > 4) want.hold = true;
    else if (here && d > 2.4) want.hold = true;
    else if (next) {
      want.x = next.x - girl.x;
      want.z = next.z - girl.z;
      const len = Math.hypot(want.x, want.z) || 1;
      want.x /= len;
      want.z /= len;
      want.facing = Math.atan2(want.x, want.z);
      want.run = d < runsAt || (!night.line && d < 12 && tries % 5 !== 0);
    }
    if (freezes && !night.line && near && d > 2.6 && d < 9 && near.goal && apart(near.goal, girl) > 1.2) want.x = want.z = 0;
    if (near && d < 3.4 && near.mode === 'line' && near.stopped <= 0 && night.battery > 5 && clearBetween(girl, near, house.walls)) {
      want.facing = Math.atan2(near.x - girl.x, near.z - girl.z);
      want.hard = true;
    }
    if (night.line && night.pinsLeft > 0 && night.gap() < pinsWhen && night.gap() > 1.8 && night.time > pinned + 3) {
      want.pin = true;
      pinned = night.time;
    }
    if (night.line && night.snips > 0 && ((d < 1.9 && near.mode === 'line') || stuck > 10)) {
      want.snip = true;
      stuck = 0;
    } else if (!night.line && night.time % 1 < DT && nans.every((n) => apart(n, girl) > (tries % 2 ? 5 : 9)) && night.threadLeft() > tiesOnWith) want.snip = true;
    night.step(want, DT);
    for (const n of night.news.splice(0)) say(n.what, n.metres?.toFixed(1) ?? n.trick ?? '', `gap ${night.gap()?.toFixed(1)} left ${night.threadLeft().toFixed(0)}`);
  }
  return { out: night.over?.how === 'out', why: night.over?.how || 'too long', time: +night.time.toFixed(1), loops: night.count.loops, snips: night.count.snips, closest: +closest.toFixed(2) };
}

function fear(floor, nans, shy) {
  const dread = new Float32Array(floor.w * floor.h);
  for (const n of nans) for (let c = 0; c < dread.length; c++) {
    const p = floor.place(c), d = Math.hypot(p.x - n.x, p.z - n.z);
    if (d < shy) dread[c] += 30 * (1 - d / shy) + 4;
    else if (d < shy + 2) dread[c] += 0.5;
  }
  return dread;
}
