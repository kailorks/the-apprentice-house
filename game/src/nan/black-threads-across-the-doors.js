// Her own thread, strung ankle-high across doorways. Dull black: only the torch finds it. Walk into one and she
// knows exactly where you are; stop and unpick it and she never hears.
export function stringTheDoors(house, count, chance) {
  const far = house.doors.filter((d) => d.x > 3.5);
  return chance.shuffle(far).slice(0, count).map((d) => ({ x: d.x, z: d.z, upright: d.upright, whole: true }));
}

export function walkIntoThreads(night) {
  const { girl } = night;
  for (const w of night.wires) {
    if (!w.whole || Math.abs(girl.x - w.x) > (w.upright ? 0.2 : 0.6) || Math.abs(girl.z - w.z) > (w.upright ? 0.6 : 0.2)) continue;
    w.whole = false;
    for (const nan of night.nans) nan.startle(5);
    night.count.wires++;
    night.tell('black-thread', { at: w });
  }
}
