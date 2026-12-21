// Walks Ida through a written list: { to }, { find }, { search }, { wait }, { press }, { run }. The rules of the night
// apply to her as they do to anybody.
const STEP = 1 / 30;

export function followTheSteps(night, scene, stop = Infinity, tell = () => {}, watch = null) {
  const steps = [...scene.steps], apart = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
  let way = [], restTill = 0, running = false;
  while (!night.over && night.time < stop && (steps.length || way.length || night.time < restTill)) {
    const { girl, house } = night, want = { x: 0, z: 0, facing: girl.facing };
    if (!way.length && steps.length && night.time >= restTill) {
      const s = steps[0], goal = s.to || (s.find && night.hidden.filter((h) => !h.taken && h.what === s.find)[s.nth || 0]);
      if (goal) way = house.floor.way(girl, goal) || [];
      if (s.wait) restTill = night.time + s.wait;
      if (s.press) want[s.press] = true;
      running = !!s.run;
      want.hold = !!s.search;
      if (!s.search || !night.hidden.some((h) => !h.taken && apart(h, girl) < 0.8)) steps.shift();
    }
    while (way.length && apart(way[0], girl) < 0.22) way.shift();
    if (way.length) {
      const d = apart(way[0], girl), ahead = way[Math.min(4, way.length - 1)];
      Object.assign(want, { x: (way[0].x - girl.x) / d, z: (way[0].z - girl.z) / d, run: running, facing: Math.atan2(ahead.x - girl.x, ahead.z - girl.z) });
    }
    night.step(want, STEP);
    for (const n of night.news.splice(0)) tell(n);
    if (watch?.(night)) return;
  }
}
