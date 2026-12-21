// Paper with a faded sprig, damp coming down from the ceiling and pale squares where pictures hung; boarded wood below.
import * as THREE from '../../vendor/three.module.min.js';
import { seededChance } from '../night/seeded-chance.js';

const SIZE = 512;
function painted(paint) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = SIZE;
  paint(cv.getContext('2d'), seededChance(61));
  const map = new THREE.CanvasTexture(cv);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

let paper, boards;
export const wallpaper = () => (paper ||= painted((g, chance) => {
  g.fillStyle = '#cfcfcf';
  g.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#bcbcbc' : '#d6d6d6';
    g.fillRect(i * 64, 0, 64, SIZE);
    g.fillStyle = '#8d8d8d';
    g.fillRect(i * 64, 0, 2, SIZE);
  }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) sprig(g, i * 64 + 32, j * 73 + (i % 2) * 36 + 20);
  for (let i = 0; i < 7; i++) {
    const x = chance() * SIZE, wide = chance.between(20, 70), long = chance.between(120, 330), run = g.createLinearGradient(0, 0, 0, long);
    run.addColorStop(0, 'rgba(20,16,10,.62)');
    run.addColorStop(1, 'rgba(20,16,10,0)');
    g.fillStyle = run;
    g.fillRect(x, 0, wide, long);
  }
  g.fillStyle = 'rgba(255,255,255,.2)';
  g.fillRect(120, 150, 86, 108);
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.strokeRect(120, 150, 86, 108);
}));

function sprig(g, x, y) {
  g.strokeStyle = g.fillStyle = '#6f6f6f';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(x, y + 18);
  g.quadraticCurveTo(x + 5, y, x, y - 14);
  g.stroke();
  for (const [dx, dy, turn] of [[-8, 6, 0.7], [8, 0, -0.7], [0, -17, 0]]) {
    g.beginPath();
    g.ellipse(x + dx, y + dy, 4, 8.5, turn, 0, 7);
    g.fill();
  }
}

export const boarding = () => (boards ||= painted((g, chance) => {
  for (let i = 0; i < 16; i++) {
    const v = 150 + Math.floor(chance() * 70);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(i * 32, 0, 32, SIZE);
    g.fillStyle = 'rgba(0,0,0,.65)';
    g.fillRect(i * 32, 0, 3, SIZE);
  }
}));
