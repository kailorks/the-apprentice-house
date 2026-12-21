// The photographs: real nights, walked by a written-down set of steps, stopped at one moment and drawn by the game.
import { Night } from '../night/a-night-in-the-house.js';
import { nightNumbered } from '../night/every-night-there-is.js';
import { marksFor } from '../night/three-stitches-for-a-night.js';
import { sewIntoTheBook } from '../night/what-is-kept.js';
import { theEnd } from '../screens/sewn-in-or-walked-out.js';
import { drawHud, openHud } from '../screens/what-ida-can-tell.js';
import { SCENES } from './four-moments.js';
import { followTheSteps } from './follow-the-written-steps.js';

export function takeThePhotograph(asked, { stage, sayings }) {
  const scene = SCENES[asked.get('shot')] || JSON.parse(asked.get('scene')), night = new Night({ ...nightNumbered(scene.night), ...scene.card });
  const heard = [];
  followTheSteps(night, scene, Number(asked.get('at')) || scene.at, (n) => { if (n.what !== 'learned') heard.push(n); });
  for (const n of heard) if (night.time - n.time < 3.8) sayings.hear(n); // older words would have faded by now
  stage.set(night);
  scene.pose?.(night, stage);
  if (scene.face !== undefined) night.girl.facing = scene.face;
  if (scene.pulse && night.line) night.pulse = { s: night.line.length * 0.3, speed: 0, shown: scene.pulse * 3 };
  if (scene.says) sayings.say(scene.says, 1e7);
  stage.look = scene.look || null;
  stage.goInside(!!scene.inside);
  if (scene.inside) stage.eye = { yaw: scene.yaw ?? night.girl.facing, pitch: scene.pitch ?? -0.1 };
  for (let k = 0; k < 40; k++) stage.torch.follow(night, 0.4, stage.inside);
  const draw = () => {
    stage.draw(night, scene.clock ?? 1.3, 0.2);
    if (scene.end) return;
    drawHud(night, stage, sayings);
  };
  if (!scene.end) openHud(night);
  for (let k = 0; k < 30; k++) draw();
  if (scene.end === 'sewn') {
    stage.fall(night);
    stage.draw(night, 0.4, 0.2);
  }
  const book = { sewn: {} };
  if (scene.end === 'out') sewIntoTheBook(book, night, marksFor(night), false);
  if (scene.end) theEnd(night, scene.end === 'out' ? [['Another night', '', null], ['Again', '', null], ['Leave the house', '', null]] : [['Again', '', null], ['Leave the house', '', null]], book);
  window.theHouse = { night, stage };
  document.body.dataset.t = night.time.toFixed(1);
  document.body.dataset.ready = 'yes';
}
