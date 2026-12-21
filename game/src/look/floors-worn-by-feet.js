// Floor coverings painted on small canvases: boards with a worn track, wash-house tiles, cracked stone, lino, carpet.
import * as THREE from '../../vendor/three.module.min.js';
import { seededChance } from '../night/seeded-chance.js';

const SIZE = 512;
const tones = {
  boards: ['#4a3b2d', '#54442f', '#443628', '#5a4835'], runner: ['#4a3b2d', '#54442f', '#443628', '#50402f'], tiles: ['#6c7069', '#3d4441'], stone: ['#4d5254', '#565b5b', '#474c50'],
  lino: ['#58645c', '#4e5a53'], carpet: ['#46343a', '#3d2f38'],
};

const laid = {};
export function floorOf(kind) {
  if (laid[kind]) return laid[kind];
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), chance = seededChance(kind.length * 31 + 5), tone = tones[kind];
  cv.width = cv.height = SIZE;
  if (kind === 'boards' || kind === 'runner') boards(g, chance, tone);
  else if (kind === 'tiles' || kind === 'lino') checks(g, chance, tone, kind === 'tiles' ? 8 : 4);
  else if (kind === 'stone') flags(g, chance, tone);
  else carpet(g, chance, tone);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${chance() < 0.7 ? '0,0,0' : '210,200,180'},${chance() * 0.09})`;
    g.fillRect(chance() * SIZE, chance() * SIZE, chance() * 9, chance() * 3);
  }
  const map = new THREE.CanvasTexture(cv);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return (laid[kind] = new THREE.MeshStandardMaterial({ map, roughness: kind === 'tiles' || kind === 'lino' ? 0.5 : 0.88 }));
}

function boards(g, chance, tone) {
  const n = 12, w = SIZE / n;
  for (let i = 0; i < n; i++) {
    let y = -chance() * 200;
    while (y < SIZE) {
      const len = chance.between(150, 330);
      g.fillStyle = chance.pick(tone);
      g.fillRect(i * w, y, w, len);
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(i * w, y, w, 2);
      g.fillRect(i * w, y, 2.5, len);
      g.strokeStyle = 'rgba(0,0,0,.13)';
      for (let k = 0; k < 4; k++) {
        const x = i * w + chance() * w;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + 5, y + len / 3, x - 5, y + len / 1.5, x + 2, y + len);
        g.stroke();
      }
      y += len;
    }
  }
}

function checks(g, chance, tone, n) {
  const w = SIZE / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = tone[(i + j) % 2];
    g.fillRect(i * w, j * w, w, w);
    g.fillStyle = `rgba(0,0,0,${chance() * 0.25})`;
    g.fillRect(i * w, j * w, w, w);
    g.strokeStyle = 'rgba(0,0,0,.5)';
    g.lineWidth = 2;
    g.strokeRect(i * w, j * w, w, w);
  }
}

function flags(g, chance, tone) {
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const x = ((i + (j % 2) * 0.5) * SIZE) / 4;
    g.fillStyle = chance.pick(tone);
    for (const o of [0, -SIZE]) {
      g.fillRect(x + o + 2, (j * SIZE) / 4 + 2, SIZE / 4 - 4, SIZE / 4 - 4);
    }
  }
}

function carpet(g, chance, tone) {
  g.fillStyle = tone[0];
  g.fillRect(0, 0, SIZE, SIZE);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    g.fillStyle = tone[1];
    g.beginPath();
    g.ellipse((i + (j % 2) / 2) * 64 + 32, j * 64 + 32, 20, 26, 0, 0, 7);
    g.fill();
    g.strokeStyle = 'rgba(200,180,150,.12)';
    g.lineWidth = 3;
    g.stroke();
  }
}
