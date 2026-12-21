// Between story nights: three notions, take one.
import { seededChance } from '../night/seeded-chance.js';
import { NOTIONS } from '../night/twelve-notions.js';
import { open } from './open-and-shut.js';

export function threeFromTheBasket(book) {
  return seededChance(book.story * 53 + 11).shuffle(NOTIONS.filter((n) => !book.notions.includes(n.id))).slice(0, 3);
}

export function pickANotion(book, picked) {
  const three = threeFromTheBasket(book);
  const page = open(`<div class="page"><h2>The workbasket</h2><p>One thing for your pocket. You keep it until the last night.</p><div class="three">${three.map((n) => `<button data-id="${n.id}">${n.name}<small>${n.does}</small></button>`).join('')}</div></div>`, true);
  page.querySelector('.three').onclick = (e) => {
    const id = e.target.closest('button')?.dataset.id;
    if (id) picked(id);
  };
}
