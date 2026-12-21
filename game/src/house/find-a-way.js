// The floor as a net of small squares, and the shortest walk across it.
const CELL = 0.4;

export class Floor {
  constructor(width, depth, solids, body = 0.29) {
    this.w = Math.ceil(width / CELL);
    this.h = Math.ceil(depth / CELL);
    this.open = new Uint8Array(this.w * this.h).fill(1);
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
      const x = (i + 0.5) * CELL, z = (j + 0.5) * CELL;
      for (const s of solids) if (x > s.x0 - body && x < s.x1 + body && z > s.z0 - body && z < s.z1 + body) {
        this.open[j * this.w + i] = 0;
        break;
      }
    }
  }

  square(p) {
    const i = Math.max(0, Math.min(this.w - 1, Math.floor(p.x / CELL))), j = Math.max(0, Math.min(this.h - 1, Math.floor(p.z / CELL)));
    if (this.open[j * this.w + i]) return j * this.w + i;
    let best = -1, near = Infinity;
    for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
      const u = i + di, v = j + dj;
      if (u < 0 || v < 0 || u >= this.w || v >= this.h || !this.open[v * this.w + u]) continue;
      const d = Math.hypot((u + 0.5) * CELL - p.x, (v + 0.5) * CELL - p.z);
      if (d < near) [near, best] = [d, v * this.w + u];
    }
    return best;
  }

  place = (c) => ({ x: ((c % this.w) + 0.5) * CELL, z: (Math.floor(c / this.w) + 0.5) * CELL });

  // walking distance from a point to every square; `dread` adds cost to squares somebody would rather not cross
  spread(from, dread = null) {
    const dist = new Float32Array(this.w * this.h).fill(Infinity), start = this.square(from), ring = [[]];
    if (start < 0) return dist;
    dist[start] = 0;
    ring[0].push(start);
    for (let k = 0; k < ring.length; k++) {
      for (const c of ring[k] || []) {
        if (Math.round(dist[c] * 5) > k) continue;
        const x = c % this.w;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          if ((!di && !dj) || x + di < 0 || x + di >= this.w) continue;
          const n = c + dj * this.w + di;
          if (n < 0 || n >= dist.length || !this.open[n]) continue;
          if (di && dj && !(this.open[c + di] && this.open[c + dj * this.w])) continue;
          const d = dist[c] + (di && dj ? 1.4142 : 1) * CELL + (dread ? dread[n] : 0);
          if (d < dist[n] - 1e-4) {
            dist[n] = d;
            const at = Math.max(k, Math.round(d * 5));
            (ring[at] ||= []).push(n);
          }
        }
      }
      ring[k] = null;
    }
    return dist;
  }

  // the way from a to b as places, worked back from b's distances
  way(a, b, dread = null) {
    const dist = this.spread(b, dread);
    let c = this.square(a);
    if (c < 0 || dist[c] === Infinity) return null;
    const out = [], cost = dist[c];
    for (let guard = 0; guard < 600 && dist[c] > 0; guard++) {
      let best = c;
      const x = c % this.w;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const n = c + dj * this.w + di;
        if (x + di < 0 || x + di >= this.w || n < 0 || n >= dist.length) continue;
        if (di && dj && !(this.open[c + di] && this.open[c + dj * this.w])) continue;
        if (dist[n] < dist[best]) best = n;
      }
      if (best === c) break;
      c = best;
      out.push(this.place(c));
    }
    out.push({ x: b.x, z: b.z });
    out.cost = cost;
    return out;
  }
}
