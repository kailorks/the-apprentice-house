// Which nights are photographed, and what Ida did before the shutter.
const ROUND_THE_DORMITORY = [{ to: { x: 2.7, z: 12.5 } }, { find: 'tape' }, { search: true }, { to: { x: 7.5, z: 4.6 } }, { to: { x: 1.5, z: 8.5 } }];
const DOWN_THE_LONG_HALL = [{ to: { x: 12.5, z: 11.8 } }, { find: 'tape' }, { search: true }, { wait: 4 }, { to: { x: 7.4, z: 11.8 } }, { to: { x: 10.5, z: 7.6 } }];
const PAST_THE_BEDS = [{ to: { x: 2.4, z: 3.2 } }, { find: 'tape' }, { search: true }, { wait: 4 }, { to: { x: 7.5, z: 3.2 } }, { to: { x: 1.5, z: 7.4 } }];

export const SCENES = {
  cover: { night: 46, at: 32.37, card: { knows: { loop: 1, beam: 2 } }, steps: ROUND_THE_DORMITORY, look: { x: 6.9, z: 6.95, up: 11.6, back: 8.9 }, face: 2.53, pulse: 1 },
  eyes: { night: 149, at: 28.2, card: { knows: { loop: 1, beam: 2 } }, inside: true, steps: DOWN_THE_LONG_HALL, face: 1.78, pitch: -0.02, pulse: 0.5 },
  sewn: { night: 99, end: 'sewn', card: { knows: { loop: 1, beam: 2 } }, steps: [...PAST_THE_BEDS.slice(0, 5), { wait: 200 }] },
  out: { night: 78, end: 'out', steps: [{ find: 'tape', nth: 2 }, { search: true }, { find: 'tape', nth: 1 }, { search: true }, { to: { x: 2.9, z: 11.1 } }, { find: 'tape' }, { search: true }, { to: { x: 0.75, z: 6.86 } }] },
};
