// Every trick works best the first time. Each use sews a stitch in her sampler, and the trick holds her for less.
export const TRICKS = {
  loop: { name: 'Your loops', effect: 'unpicks them faster' },
  pin: { name: 'Your pins', effect: 'draws them out quicker' },
  beam: { name: 'Your light', effect: 'stops covering her face' },
  still: { name: 'Your stillness', effect: 'keeps walking anyway' },
  snip: { name: 'Your scissors', effect: 'finds you sooner' },
};
export const STITCHES = 3;
const WORTH = [1, 0.72, 0.5, 0.32];

export const holdsFor = (night, trick) => WORTH[Math.min(STITCHES, night.learned[trick])];

export function learn(night, trick) {
  if (night.learned[trick] >= STITCHES) return;
  night.learned[trick]++;
  night.tell('learned', { trick, stitches: night.learned[trick] });
}
