// What a finished night is worth: three stitches, each asking for a different kind of care.
export const STITCH_MARKS = [
  { id: 'out', name: 'Walked out', test: (n) => n.over?.how === 'out' },
  { id: 'whole', name: 'Never cut the line', test: (n) => n.over?.how === 'out' && n.count.snips === 0 },
  { id: 'swift', name: 'Home inside three minutes', test: (n) => n.over?.how === 'out' && n.time <= 180 },
];
export const marksFor = (night) => STITCH_MARKS.map((m) => ({ ...m, won: m.test(night) }));
