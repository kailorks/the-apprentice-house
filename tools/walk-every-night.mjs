// A machine walks every night there is and has to come out of the front door of each one.
//   node tools/walk-every-night.mjs            all 288, split across worker processes
//   node tools/walk-every-night.mjs story      the 12 nights of the story
//   node tools/walk-every-night.mjs 17         one night, talking
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { nightNumbered, NIGHTS } from '../game/src/night/every-night-there-is.js';
import { STORY } from '../game/src/night/twelve-nights-of-the-story.js';
import { walkOut } from './a-careful-walker.mjs';

const what = process.argv[2] || 'all';
const cards = what === 'story' ? STORY : what === 'all' || what === 'part' ? Array.from({ length: NIGHTS }, (_, i) => nightNumbered(i + 1)) : what.split(',').map((n) => nightNumbered(Number(n)));

if (what === 'part') {
  const [from, step] = process.argv.slice(3).map(Number), out = [];
  for (let i = from; i < cards.length; i += step) out.push({ name: cards[i].name, ...walkOut(cards[i]) });
  process.send(out, () => process.exit());
} else if (what === 'all') {
  const n = Math.max(2, Math.min(8, availableParallelism() - 2)), began = Date.now();
  const parts = await Promise.all(Array.from({ length: n }, (_, i) => new Promise((done) => fork(process.argv[1], ['part', i, n]).on('message', done))));
  report(parts.flat(), began);
} else {
  const began = Date.now();
  report(cards.map((c) => ({ name: c.name, ...walkOut(c, cards.length === 1) })), began);
}

function report(all, began) {
  const out = all.filter((r) => r.out), first = out.filter((r) => r.tries === 1), mean = (f) => (out.reduce((s, r) => s + f(r), 0) / out.length).toFixed(1);
  if (all.length < 20) for (const r of all) console.log(JSON.stringify(r));
  console.log(`${out.length} of ${all.length} nights walked out of (${first.length} at the first try) in ${((Date.now() - began) / 1000).toFixed(0)} s; mean ${mean((r) => r.time)} s, loops ${mean((r) => r.loops)}, snips ${mean((r) => r.snips)}, closest ${mean((r) => r.closest)} m`);
  const lost = all.filter((r) => !r.out);
  if (lost.length) console.log('lost:', lost.map((r) => `${r.name} (${r.why})`).join(', '));
  process.exitCode = lost.length ? 1 : 0;
}
