// Photographs the running game.   node tools/photograph.mjs                       everything in shots.json
//                                 node tools/photograph.mjs '?shot=cover' a.jpg    one scene to one file
import { readFileSync, writeFileSync } from 'node:fs';
import { openTheHouse, rest } from './headless-chrome.mjs';

const asked = process.argv.slice(2), list = [];
for (let i = 0; i < asked.length; i += 2) list.push({ query: asked[i], file: asked[i + 1] });
if (!list.length) for (const s of JSON.parse(readFileSync('shots.json', 'utf8'))) list.push({ query: s.query, file: `screenshots/${s.name}` });
const house = await openTheHouse();
for (const s of list) {
  await house.go(s.query);
  await rest(300);
  const ready = await house.until(s.query.includes('shot=') ? "document.body?.dataset.ready === 'yes'" : 'window.theHouse?.night', 25);
  await rest(s.query.includes('shot=') ? 200 : 1500);
  let quality = 94, shot = await house.photograph(quality);
  while (shot.length > 250 * 1024 && quality > 40) shot = await house.photograph((quality -= 3));
  writeFileSync(s.file, shot);
  console.log(s.file, ready ? `at ${await house.run('document.body.dataset.t || "live"')} s` : 'NOT READY', shot.length, 'bytes, quality', quality);
}
if (house.troubles.length) console.log([...new Set(house.troubles)].join('\n').slice(0, 2500));
await house.close();
