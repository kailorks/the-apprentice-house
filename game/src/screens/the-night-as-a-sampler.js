// When a night is over it is sewn: the house in brown, the way you walked in red, a knot for every loop that held her,
// and a black cross if that is where it stopped.
import { stitch } from '../look/cross-stitch.js';

export function sampler(night, width = 700) {
  const { house } = night, cell = 0.4, cols = Math.ceil(house.width / cell) + 8, rows = Math.ceil(house.depth / cell) + 8, size = width / cols;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), out = night.over?.how === 'out', put = (x, z) => [(x / cell + 4) * size, (z / cell + 4) * size];
  cv.width = width * 2;
  cv.height = rows * size * 2;
  cv.style.width = `${width}px`;
  g.scale(2, 2);
  g.fillStyle = out ? '#e6dcc6' : '#191d21';
  g.fillRect(0, 0, width, rows * size);
  g.fillStyle = out ? 'rgba(120,100,70,.13)' : 'rgba(255,255,255,.045)';
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if ((i + j) % 2) g.fillRect(i * size, j * size, size, size);
  const inside = (list, x, z) => list.some((s) => !s.unseen && x > s.x0 - 0.16 && x < s.x1 + 0.16 && z > s.z0 - 0.16 && z < s.z1 + 0.16);
  for (let i = -1; i < cols - 6; i++) for (let j = -1; j < rows - 6; j++) {
    const x = (i + 0.5) * cell, z = (j + 0.5) * cell, [px, py] = put(i * cell, j * cell);
    if (inside(house.walls, x, z)) stitch(g, px, py, size, out ? '#6b4d36' : '#76706a');
    else if (inside(house.things, x, z)) stitch(g, px, py, size, out ? '#c5b491' : '#2d3338');
  }
  for (let i = 0; i < cols; i += 1) for (const j of [1, rows - 2]) stitch(g, i * size, j * size, size, i % 4 < 2 ? '#d1212c' : out ? '#6b4d36' : '#4d5459');
  for (let j = 2; j < rows - 2; j++) for (const i of [1, cols - 2]) stitch(g, i * size, j * size, size, j % 4 < 2 ? '#d1212c' : out ? '#6b4d36' : '#4d5459');
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = '#d1212c';
  g.lineWidth = size * 0.42;
  g.setLineDash([size * 0.85, size * 0.6]);
  g.beginPath();
  night.trail.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...put(p.x, p.z)));
  g.stroke();
  g.setLineDash([]);
  g.font = '700 15px Barlow';
  g.textAlign = 'center';
  const ink = out ? '#3a2418' : '#efe6d3', say = (at, words, colour = ink) => {
    const [x, y] = put(at.x, at.z), w = g.measureText(words).width + 12;
    g.fillStyle = out ? '#f4ecd9' : '#07090c';
    g.fillRect(x - w / 2, y - 30, w, 20);
    g.fillStyle = colour;
    g.fillText(words, x, y - 15);
  };
  for (const h of night.hidden) if (h.what === 'tape') {
    const [x, y] = put(h.x, h.z);
    g.fillStyle = h.taken ? '#d1212c' : '#8a8478';
    g.fillRect(x - 6, y - 6, 12, 12);
    say(h, h.taken ? h.tape.name : 'not found');
  }
  for (const d of night.dropped) if (d.knot) {
    const [x, y] = put(d.points[0].x, d.points[0].z);
    g.strokeStyle = ink;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, size * 1.3, 0, 7);
    g.stroke();
    say(d.points[0], 'sewn in here', '#d1212c');
  }
  if (!out && night.over) {
    const [x, y] = put(night.girl.x, night.girl.z);
    stitch(g, x - size * 1.8, y - size * 1.8, size * 3.6, '#efe6d3');
    say({ x: night.girl.x, z: night.girl.z - 0.5 }, 'the thread stops');
  }
  return cv;
}
