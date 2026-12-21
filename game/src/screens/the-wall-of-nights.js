// Every night there is as one small square, a row to a temper, with the ones you walked out of sewn in red.
import { stitch } from '../look/cross-stitch.js';
import { PLANS } from '../house/build-a-house.js';
import { TEMPERS } from '../nan/six-tempers.js';
import { NIGHTS } from '../night/every-night-there-is.js';

export function theWallOfNights(sewn, now, width) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), names = 142, size = (width - names) / PLANS, row = 21, done = Object.keys(sewn).length;
  cv.width = width * 2;
  cv.height = (TEMPERS.length * row + 34) * 2;
  cv.style.width = `${width}px`;
  g.scale(2, 2);
  g.font = '700 19px Barlow';
  g.fillStyle = '#efe6d3';
  g.fillText(`${done} of ${NIGHTS} nights sewn`, 0, 17);
  TEMPERS.forEach((t, j) => {
    const y = 32 + j * row;
    g.font = '500 16px Barlow';
    g.fillStyle = '#b3ac9c';
    g.fillText(t.name, 0, y + 13);
    for (let i = 0; i < PLANS; i++) {
      const n = j * PLANS + i + 1, x = names + i * size;
      g.fillStyle = sewn[n] ? '#efe6d3' : '#1b2025';
      g.fillRect(x, y, size - 2, row - 5);
      if (sewn[n]) stitch(g, x, y + 2, size - 2, '#d1212c');
      if (n === now) {
        g.strokeStyle = '#ff3b44';
        g.lineWidth = 2;
        g.strokeRect(x - 2, y - 2, size + 2, row - 1);
      }
    }
  });
  return cv;
}
