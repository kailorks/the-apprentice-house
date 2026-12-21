// The small geometry everything on the floor shares: distances, nearest points, and whether a straight line is clear.
export const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const between = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });

export function nearestOn(a, b, p) {
  const dx = b.x - a.x, dz = b.z - a.z, len2 = dx * dx + dz * dz;
  const t = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / len2)) : 0;
  const x = a.x + dx * t, z = a.z + dz * t;
  return { x, z, t, d: Math.hypot(p.x - x, p.z - z) };
}

// how far along a→b the first solid is met (1 = nothing in the way); every solid is an upright box on the floor
export function firstHit(a, b, solids, swell = 0) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const loX = Math.min(a.x, b.x), hiX = Math.max(a.x, b.x), loZ = Math.min(a.z, b.z), hiZ = Math.max(a.z, b.z);
  let first = 1;
  for (const s of solids) {
    const x0 = s.x0 - swell, x1 = s.x1 + swell, z0 = s.z0 - swell, z1 = s.z1 + swell;
    if (hiX <= x0 || loX >= x1 || hiZ <= z0 || loZ >= z1) continue;
    let t0 = 0, t1 = 1;
    if (Math.abs(dx) < 1e-9) {
      if (a.x <= x0 || a.x >= x1) continue;
    } else {
      const u = (x0 - a.x) / dx, v = (x1 - a.x) / dx;
      t0 = Math.max(t0, Math.min(u, v));
      t1 = Math.min(t1, Math.max(u, v));
    }
    if (Math.abs(dz) < 1e-9) {
      if (a.z <= z0 || a.z >= z1) continue;
    } else {
      const u = (z0 - a.z) / dz, v = (z1 - a.z) / dz;
      t0 = Math.max(t0, Math.min(u, v));
      t1 = Math.min(t1, Math.max(u, v));
    }
    if (t1 - t0 > 1e-6 && t0 < first) first = t0;
  }
  return first;
}

export const clearBetween = (a, b, solids, swell = 0) => firstHit(a, b, solids, swell) === 1;

// pushes a round body out of every box it overlaps
export function keepOut(p, r, solids) {
  for (let pass = 0; pass < 2; pass++) {
    for (const s of solids) {
      const cx = Math.max(s.x0, Math.min(s.x1, p.x)), cz = Math.max(s.z0, Math.min(s.z1, p.z));
      const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-9) {
        const d = Math.sqrt(d2);
        p.x = cx + (dx / d) * r;
        p.z = cz + (dz / d) * r;
      } else {
        const out = [[p.x - s.x0, -1, 0], [s.x1 - p.x, 1, 0], [p.z - s.z0, 0, -1], [s.z1 - p.z, 0, 1]].sort((u, v) => u[0] - v[0])[0];
        p.x += out[1] * (out[0] + r);
        p.z += out[2] * (out[0] + r);
      }
    }
  }
  return p;
}
