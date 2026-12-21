// Letters and pictures sewn in cross-stitch, the way the girls had to learn them.
const LETTERS = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110',
  E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000', G: '01110100011000010111100011000101110', H: '10001100011000111111100011000110001',
  I: '11111001000010000100001000010011111', J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111',
  M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000',
  Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100',
  U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', W: '10001100011000110101101011101110001', X: '10001100010101000100010101000110001',
  Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111', ' ': '0'.repeat(35),
};

export function stitch(g, x, y, size, colour) {
  g.strokeStyle = colour;
  g.lineCap = 'round';
  g.lineWidth = size * 0.3;
  const a = size * 0.17, b = size * 0.83;
  g.globalAlpha = 0.8;
  g.beginPath();
  g.moveTo(x + a, y + b);
  g.lineTo(x + b, y + a);
  g.stroke();
  g.globalAlpha = 1;
  g.beginPath();
  g.moveTo(x + a, y + a);
  g.lineTo(x + b, y + b);
  g.stroke();
}

export function sewn(words, size, colour = '#ff3b44') {
  const cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio * 1.5), wide = words.length * 6 - 1;
  cv.width = wide * size * dpr;
  cv.height = 7 * size * dpr;
  cv.style.width = `${wide * size}px`;
  cv.style.display = 'block';
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  [...words.toUpperCase()].forEach((ch, k) => {
    [...(LETTERS[ch] || LETTERS[' '])].forEach((on, i) => { if (on === '1') stitch(g, (k * 6 + (i % 5)) * size, Math.floor(i / 5) * size, size, colour); });
  });
  cv.setAttribute('aria-label', words);
  return cv;
}
