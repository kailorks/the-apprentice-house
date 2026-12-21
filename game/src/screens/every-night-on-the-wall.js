// All 288 nights, one square each: a row of floors for every temper. Sewn squares are the ones you walked out of.
import { PLANS } from '../house/build-a-house.js';
import { TEMPERS } from '../nan/six-tempers.js';
import { NIGHTS, nightNumbered } from '../night/every-night-there-is.js';
import { open } from './open-and-shut.js';

export function everyNight(book, enter, back) {
  const page = open(`<div class="page"><button class="back">Back</button><h2>Any night</h2><p>${NIGHTS} nights. ${Object.keys(book.sewn).length} of them have a stitch in.</p>
    <div class="wall">${TEMPERS.map((t, row) => `<section><h4>${t.name}<small>${t.says}</small></h4><div>${Array.from({ length: PLANS }, (_, i) => {
    const n = row * PLANS + i + 1, won = book.sewn[n];
    return `<button data-n="${n}" class="${won ? 'sewn' : ''}">${won ? '×'.repeat(won) : i + 1}</button>`;
  }).join('')}</div></section>`).join('')}</div></div>`, true);
  page.querySelector('.back').onclick = back;
  page.querySelector('.wall').onclick = (e) => { if (e.target.dataset.n) enter(nightNumbered(Number(e.target.dataset.n))); };
}
