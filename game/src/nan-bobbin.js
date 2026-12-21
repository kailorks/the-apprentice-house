// Nan Bobbin. The front of the house: which screen is up, and the beat that runs a night.
import { Night } from './night/a-night-in-the-house.js';
import { Stage } from './look/stage.js';
import { Hands } from './play/keyboard-and-mouse.js';
import { House as Sound } from './sound/the-quiet-and-then-not.js';
import { closeHud, drawHud, openHud } from './screens/what-ida-can-tell.js';
import { Sayings } from './screens/what-the-house-says.js';
import { shut, open, menu } from './screens/open-and-shut.js';
import { theFrontDoor } from './screens/the-front-door.js';
import { theEnd } from './screens/sewn-in-or-walked-out.js';
import { everyNight } from './screens/every-night-on-the-wall.js';
import { pickANotion } from './screens/pick-from-the-workbasket.js';
import { theRules } from './screens/how-the-thread-works.js';
import { nightNumbered, tonight } from './night/every-night-there-is.js';
import { marksFor } from './night/three-stitches-for-a-night.js';
import { STORY } from './night/twelve-nights-of-the-story.js';
import { kitFrom } from './night/twelve-notions.js';
import { keep, remembered, sewIntoTheBook } from './night/what-is-kept.js';
import { takeThePhotograph } from './photo/scenes-for-the-camera.js';

const BEAT = 1 / 60, canvas = document.getElementById('house');
const stage = new Stage(canvas), hands = new Hands(canvas, stage), sound = new Sound(), sayings = new Sayings(), book = remembered();
let night = null, playing = false, paused = false, owed = 0, last = 0, endsAt = 0;

function enter(card) {
  const kit = kitFrom(card.story ? book.notions : []);
  night = new Night(card, kit);
  stage.eye = { yaw: Math.PI / 2, pitch: -0.08 };
  stage.look = null;
  stage.set(night);
  shut();
  openHud(night);
  sound.start();
  sayings.say(card.says || `${night.temper.name}. ${night.temper.says}`, 6000);
  playing = true;
  paused = false;
  endsAt = 0;
}

const go = {
  story: () => { const i = Math.min(book.story, STORY.length - 1); enter({ ...STORY[i], story: i + 1 }); },
  tonight: () => enter(tonight()),
  any: () => everyNight(book, enter, home),
  rules: () => theRules(home),
};

export function home() {
  playing = false;
  closeHud();
  night = new Night(nightNumbered(7));
  stage.goInside && (stage.inside = false);
  stage.set(night);
  stage.look = { x: 5.4, z: 8.6, up: 13, back: 9 };
  theFrontDoor(book, go);
}

function finish() {
  playing = false;
  document.exitPointerLock?.();
  closeHud();
  sound.hush();
  const out = night.over.how === 'out', { card } = night;
  if (!out) stage.fall(night);
  const again = ['Again', '', () => enter(card)], leave = ['Leave the house', '', home];
  if (out) sewIntoTheBook(book, night, marksFor(night));
  if (out && card.story === book.story + 1 && book.story < STORY.length) {
    book.story++;
    keep(book);
    const on = () => (book.story >= STORY.length ? home() : pickANotion(book, (id) => { book.notions.push(id); keep(book); go.story(); }));
    return theEnd(night, [[book.story >= STORY.length ? 'The register is whole again' : 'The next night', '', on], again, leave], book);
  }
  theEnd(night, out ? [['Another night', '', go.any], again, leave] : [again, leave], book);
}

function pause() {
  if (!playing || endsAt) return;
  paused = !paused;
  if (!paused) return shut();
  document.exitPointerLock?.();
  const page = open('<div class="title"><p>The house waits.</p></div>', true);
  page.querySelector('.title').append(menu([['Go on', '', pause], ['Start this night again', '', () => enter(night.card)], ['Leave the house', '', home]]));
}

addEventListener('keydown', (e) => {
  if (e.code === 'KeyV' && playing) {
    if (!stage.inside) stage.eye.yaw = night.girl.facing;
    stage.goInside(!stage.inside);
    if (stage.inside) canvas.requestPointerLock?.()?.catch?.(() => {});
    else document.exitPointerLock?.();
  }
  if (e.code === 'KeyP' || e.code === 'Escape') pause();
  if (e.code === 'KeyM') sound.mute();
});

function beat(now) {
  requestAnimationFrame(beat);
  const dt = Math.min(0.1, (now - last) / 1000 || 0);
  last = now;
  if (!night) return;
  if (playing && !paused) {
    owed += dt;
    while (owed >= BEAT) {
      owed -= BEAT;
      night.step(hands.want(night.girl), BEAT);
    }
    for (const news of night.news.splice(0)) {
      sayings.hear(news);
      sound.hear(news);
    }
    sound.listen(night, dt);
    drawHud(night, stage, sayings);
    if (night.over && !endsAt) endsAt = now + (night.over.how === 'out' ? 700 : 1900);
    if (endsAt && now > endsAt) finish();
  }
  stage.draw(night, now / 1000, dt);
}

window.theHouse = { get night() { return night; }, stage, hands, enter, home, book };
const asked = new URLSearchParams(location.search);
Promise.all(['700', '500'].map((w) => document.fonts.load(`${w} 20px Barlow`))).then(() => (asked.has('shot') ? takeThePhotograph(asked, { stage, sayings }) : (home(), requestAnimationFrame(beat))));
