// The title screen, over the live house.
import { sewn } from '../look/cross-stitch.js';
import { STORY } from '../night/twelve-nights-of-the-story.js';
import { tonight } from '../night/every-night-there-is.js';
import { temperOf } from '../nan/six-tempers.js';
import { COUNTS } from './true-counts.js';
import { open, menu } from './open-and-shut.js';

export function theFrontDoor(book, go) {
  const next = STORY[Math.min(book.story, STORY.length - 1)], daily = tonight();
  const page = open(`<div class="title"><p>She can only walk where your thread lies.</p><p>The apprentices were unpicked from the register. Tie your thread to the front door, find the names they sewed, and come home along it. Somebody will be holding the other end.</p></div>
    <p class="counts">${COUNTS.plans} floors, ${COUNTS.tempers} tempers, ${COUNTS.nights} nights, all walked out of alive by a machine. ${COUNTS.names} names to bring home; you have ${book.names.length}.</p>`);
  const title = page.querySelector('.title');
  title.prepend(sewn('Nan Bobbin', 9.6));
  title.append(menu([
    [book.story ? 'Go back in' : 'Go in', `night ${Math.min(book.story, STORY.length - 1) + 1} of ${STORY.length}, ${next.name}`, go.story],
    ["Tonight's house", `the same for everybody, ${temperOf(daily.temper).name.toLowerCase()}`, go.tonight],
    ['Any night', `all ${COUNTS.nights}`, go.any],
    ['How the thread works', '', go.rules],
  ]));
}
