// The words round the edge of the dark: thread left, light left, how near she is, what she has learned, what each
// choice costs. No boxes, so the house stays the thing you look at.
import { FINDS, SEARCH_TAKES } from '../play/search-the-drawers.js';
import { yourNextMoves } from '../play/your-next-move.js';
import { MOODS, moodOf } from '../nan/she-feels-you-move.js';
import { STITCHES, TRICKS } from '../nan/what-she-has-learned.js';
import { sewn } from '../look/cross-stitch.js';
import { apart } from '../thread/straight-lines.js';
import { countsInWords } from './true-counts.js';
import { drawBobbin } from './the-bobbin-in-the-corner.js';

const hud = document.getElementById('hud'), labels = document.getElementById('labels'), $ = (name) => hud.querySelector(`.${name}`);

export function openHud(night) {
  hud.innerHTML = `<div class="title"><p>She can only walk <em>where your thread lies.</em></p><small></small></div><div class="names"></div><div class="moves"></div>
    <div class="learned"></div><div class="reel"><canvas width="132" height="150" style="width:66px"></canvas><p><b></b><span></span></p></div><div class="cells"><div>${'<u></u>'.repeat(4)}</div><span></span></div>
    <div class="her"></div><div class="tools"></div><div class="said"></div><div class="foot">${countsInWords()}</div>`;
  $('title').prepend(sewn('Nan Bobbin', 5.4));
  $('title').querySelector('small').textContent = `${night.card.name}. ${night.temper.name}: ${night.temper.says.charAt(0).toLowerCase()}${night.temper.says.slice(1)}`;
}

export function closeHud() {
  hud.innerHTML = labels.innerHTML = '';
}

const set = (node, html) => { if (node.was !== html) node.innerHTML = node.was = html; };

export function drawHud(night, stage, sayings) {
  if (!hud.firstChild) return;
  hud.classList.toggle('eyes', stage.inside);
  const left = night.threadLeft(), nan = night.nearestNan(), gap = night.gap(nan), mood = nan ? moodOf(night, nan) : 'asleep';
  set($('names'), `<h3>NAME TAPES</h3>${night.tapes.map((t) => `<span class="tape${night.found.includes(t) ? ' found' : ''}">${night.found.includes(t) ? t.name : 'still in the house'}</span>`).join('')}`);
  set($('moves'), `<h3>YOUR NEXT MOVE</h3>${yourNextMoves(night).map((m) => `<div class="${m.good ? 'good' : ''}"><b>${m.key || m.does}</b>${m.says}</div>`).join('')}`);
  set($('learned'), `<h3>WHAT NAN HAS LEARNED</h3>${Object.entries(TRICKS).map(([id, t]) => `<p class="${night.learned[id] ? 'known' : ''}">${t.name}<i><u>${'×'.repeat(night.learned[id])}</u>${'×'.repeat(STITCHES - night.learned[id])}</i></p>`).join('')}`);
  $('reel').classList.toggle('low', left < 6);
  set($('reel').querySelector('b'), night.line ? `${left.toFixed(0)} m` : 'CUT');
  set($('reel').querySelector('span'), night.line ? `thread left of ${Math.round(night.bobbin)}` : `${left.toFixed(0)} m to tie on with`);
  drawBobbin($('reel').querySelector('canvas'), left, night.bobbin);
  $('cells').querySelectorAll('u').forEach((u, i) => u.style.setProperty('--full', `${Math.max(0, Math.min(100, night.battery * 4 - i * 100))}%`));
  set($('cells').querySelector('span'), night.battery > 0 ? `torch ${Math.ceil(night.battery)}%${night.hard ? ', burning hard' : ''}` : 'torch dead');
  const where = !nan || mood === 'asleep' ? 'The line is yours alone' : mood === 'sewn in' ? `Sewn in for ${nan.left.toFixed(0)} s` : gap === null ? (night.line ? 'She is feeling for the line' : 'No line. No warning.') : `${gap.toFixed(0)} m of thread between you`;
  $('her').classList.toggle('close', (gap !== null && gap < 7) || mood === 'reaching' || mood === 'loose');
  set($('her'), `<b>${where}</b><ol>${MOODS.map((m) => `<li class="${m === mood ? 'on' : ''}">${m}</li>`).join('')}</ol>`);
  const tool = (key, name, n) => `<span class="${n === 0 ? 'none' : ''}"><kbd>${key}</kbd> ${name}${n === undefined ? '' : ` ${n}`}</span>`;
  set($('tools'), `${tool('Space', 'pluck')}${tool('F', 'pin', night.pinsLeft)}${tool('Q', night.line ? 'cut' : 'tie on', night.line ? night.snips : undefined)}<br>${tool('E', 'search')}${tool('Mouse', 'burn')}${tool('V', stage.inside ? 'from above' : 'her eyes')}`);
  const words = sayings.now();
  $('said').style.opacity = words ? 1 : 0;
  if (words) set($('said'), words);
  drawLabels(night, stage, nan, gap, mood);
}

function drawLabels(night, stage, nan, gap, mood) {
  const out = [], put = (p, y, cls, html) => {
    const at = stage.onScreen(p, y);
    if (at && at.x > 0 && at.x < innerWidth && at.y > 60 && at.y < innerHeight - 60) out.push(`<span class="${cls}" style="left:${at.x.toFixed(0)}px;top:${at.y.toFixed(0)}px">${html}</span>`);
  };
  const { girl } = night, loop = yourNextMoves(night).find((m) => m.id === 'loop');
  if (loop) put(loop.at, 0.9, 'do', `STEP OVER HERE<small>${loop.says}</small>`);
  if (nan && night.pulse && !stage.inside) put(nan, 2.75, 'nan', `NAN<small>${mood === 'sewn in' ? 'sewn in' : `${gap?.toFixed(0) ?? '?'} m along the line`}</small>`);
  else if (nan?.mode === 'sewn' && !stage.inside) put(nan, 2.75, 'nan', `SEWN IN<small>${nan.left.toFixed(0)} s</small>`);
  for (const h of night.hidden) if (h.seen && !h.taken && apart(h, girl) < 1.5) put(h, 1.45, 'find', `<kbd>E</kbd> ${FINDS[h.what]}${night.search?.of === h ? `<i style="transform:scaleX(${(night.search.t / SEARCH_TAKES / night.kit.search).toFixed(2)})"></i>` : ''}`);
  for (const w of night.wires) if (w.whole && apart(w, girl) < 1.4) put(w, 0.9, 'find', '<kbd>E</kbd> unpick the black thread');
  if (night.found.length === night.tapes.length) put(night.house.frontDoor, 1.4, 'do', 'FRONT DOOR');
  set(labels, out.join(''));
}
