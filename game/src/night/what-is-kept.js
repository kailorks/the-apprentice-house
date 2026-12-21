// What the browser remembers between visits: how far the story went, the notions carried, and which nights are sewn.
const KEY = 'the-apprentice-house';
const blank = { story: 0, notions: [], sewn: {}, names: [], quiet: false };

export function remembered() {
  try {
    return { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...blank };
  }
}

export function keep(book) {
  try { localStorage.setItem(KEY, JSON.stringify(book)); } catch { /* a private window keeps nothing */ }
}

export function sewIntoTheBook(book, night, marks, forGood = true) {
  const n = marks.filter((m) => m.won).length;
  if (night.card.number) book.sewn[night.card.number] = Math.max(book.sewn[night.card.number] || 0, n);
  if (night.over.how === 'out') book.names = [...new Set([...(book.names || []), ...night.found.map((t) => t.id)])];
  if (forGood) keep(book);
}
