// The thread gauge is the bobbin itself, thinner with every metre gone.
export function drawBobbin(cv, left, whole) {
  const full = Math.max(0, Math.min(1, left / whole)), key = full.toFixed(2);
  if (cv.was === key) return;
  cv.was = key;
  const g = cv.getContext('2d'), mid = 66, half = 13 + 41 * full;
  g.clearRect(0, 0, 132, 150);
  g.fillStyle = '#6d533a';
  g.fillRect(mid - 11, 16, 22, 118);
  for (let i = 0; i < 13; i++) {
    const y = 24 + i * 7.9, bow = half * (0.93 + 0.07 * Math.sin((i / 12) * Math.PI));
    g.fillStyle = i % 2 ? '#e0202b' : '#b5141e';
    g.beginPath();
    g.roundRect(mid - bow, y, bow * 2, 8.6, 4);
    g.fill();
  }
  g.fillStyle = '#a98a62';
  for (const y of [6, 128]) {
    g.beginPath();
    g.roundRect(mid - 60, y, 120, 16, 6);
    g.fill();
  }
}
