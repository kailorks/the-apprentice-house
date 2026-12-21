// Which nights are photographed, and what Ida did before the shutter.
const ROUND_THE_SCHOOLROOM = [{ to:  { x:  2.5, z:  4.5 } }, { find:  "tape" }, { search:  true }, { to:  { x:  7.6, z:  4.5 } }, { to:  { x:  1.5, z:  8.3 } }];
const THROUGH_THE_CHAPEL = [{ to:  { x:  9.9, z:  4.8 } }, { find:  "tape" }, { search:  true }, { wait:  4 }, { to:  { x:  3.3, z:  4.8 } }, { to:  { x:  7.9, z:  9 } }];
const PAST_THE_BEDS = [{ to: { x: 2.4, z: 3.2 } }, { find: 'tape' }, { search: true }, { wait: 4 }, { to: { x: 7.5, z: 3.2 } }, { to: { x: 1.5, z: 7.4 } }];

export const SCENES = {
  cover: { night: 15, at: 26.17, card: { knows: { loop: 1, beam: 2 } }, steps: ROUND_THE_SCHOOLROOM, look: { x: 6.10, z: 5.70, up: 12.8, back: 7.8 }, face: 2.03, pulse: 1 },
  eyes: { night: 109, at: 27.8, card: { knows: { loop: 1, beam: 2 } }, inside: true, steps: THROUGH_THE_CHAPEL, face: 1.36, pitch: 0.02, pulse: 0.5 },
  sewn: { night: 99, end: 'sewn', card: { knows: { loop: 1, beam: 2 } }, steps: [...PAST_THE_BEDS.slice(0, 5), { wait: 200 }] },
  out: { night: 78, end: 'out', steps: [{ find: 'tape', nth: 2 }, { search: true }, { find: 'tape', nth: 1 }, { search: true }, { to: { x: 2.9, z: 11.1 } }, { find: 'tape' }, { search: true }, { to: { x: 0.75, z: 6.86 } }] },
};
