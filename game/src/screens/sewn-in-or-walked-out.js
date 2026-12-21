// The end of a night, either way: what happened, what it was worth, and the whole walk sewn out beside it.
import { sewn } from '../look/cross-stitch.js';
import { TRICKS } from '../nan/what-she-has-learned.js';
import { marksFor } from '../night/three-stitches-for-a-night.js';
import { open, menu } from './open-and-shut.js';
import { sampler } from './the-night-as-a-sampler.js';
import { theWallOfNights } from './the-wall-of-nights.js';

export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function theEnd(night, choices, book) {
  const out = night.over.how === 'out', worst = Object.entries(night.learned).sort((a, b) => b[1] - a[1])[0];
  const page = open(`<div class="end"><h2>${out ? `You walked out of ${night.card.name}, and ${night.found.length} names came with you.` : whatWentWrong(night)}</h2>
    <p>${out ? night.found.map((t) => `<b>${t.name}</b>, ${t.note}.`).join('<br>') : `Still in the house: ${night.tapes.filter((t) => !night.found.includes(t)).map((t) => `<b>${t.name}</b>`).join(', ') || 'only you'}.`}</p>
    <ul><li><b>${clock(night.time)}</b> in the house, <b>${night.girl.walked.toFixed(0)} m</b> walked</li><li><b>${night.count.loops}</b> loops closed on her, <b>${night.spent.toFixed(0)} m</b> of thread left behind</li>
    <li>${worst[1] ? `She knows <b>${TRICKS[worst[0]].name.toLowerCase()}</b> best: ${worst[1]} of 3 stitches` : 'She learned nothing from you'}</li></ul>
    ${out ? `<ul>${marksFor(night).map((m) => `<li class="${m.won ? 'won' : ''}"><i>×</i>${m.name}</li>`).join('')}</ul>` : ''}</div>`, out);
  if (!out) page.classList.add('lost');
  const end = page.querySelector('.end'), cloth = sampler(night, out ? Math.min(700, innerWidth - 560) : 300);
  end.prepend(sewn(out ? 'Walked out' : 'Sewn in', out ? 7 : 9.5));
  end.append(menu(choices));
  const beside = document.createElement('div');
  beside.className = 'sampler';
  beside.append(cloth);
  if (out) beside.append(theWallOfNights(book.sewn, night.card.number, parseInt(cloth.style.width, 10)));
  page.append(beside);
}

function whatWentWrong(night) {
  const { nan } = night.over;
  if (!night.line) return 'You cut the thread, and there was nothing to tell you where she was.';
  if (night.atTheEnd) return 'You came to the end of the thread. She did not.';
  if (nan?.mode === 'loose') return 'She had let go of the thread, and you walked into her.';
  return 'She followed the thread hand over hand, and it ended in yours.';
}
