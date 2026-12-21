// What each choice would cost, worked out from the same rules the night runs on. Nothing here is a hint: it is
// arithmetic Ida can feel through the thread.
import { PACE } from '../nan/she-feels-you-move.js';
import { ARMS_REACH } from '../nan/she-only-walks-on-the-thread.js';
import { holdsFor } from '../nan/what-she-has-learned.js';
import { secondsSewnIn } from '../thread/close-a-loop-behind-her.js';
import { apart, clearBetween } from '../thread/straight-lines.js';

const FAR = 99;
const inSeconds = (metres, pace) => Math.max(0, Math.min(FAR, (metres - ARMS_REACH) / pace));

export function yourNextMoves(night) {
  const nan = night.nearestNan(), gap = night.gap(nan), moves = [];
  if (!nan || nan.mode === 'waiting') return [{ id: 'free', does: 'Pay out thread', says: 'nothing has hold of the other end' }];
  if (!night.line) {
    const quiet = night.girl.gait === 'still';
    return [
      { id: 'still', key: 'STAND STILL', says: 'she hears steps, not breath', good: apart(nan, night.girl) < 8 && !quiet },
      { id: 'tie', key: 'Q  TIE ON', says: 'puts her back on one path', good: apart(nan, night.girl) >= 8 },
    ];
  }
  if (nan.mode === 'sewn') return [{ id: 'home', key: 'GO NOW', says: `she is out in ${nan.left.toFixed(0)} s`, good: true }];
  if (gap === null) return [{ id: 'home', key: 'KEEP MOVING', says: 'she is feeling for the line' }];
  const loop = loopWithinReach(night, nan);
  if (loop) moves.push({ id: 'loop', key: 'STEP OVER YOUR LINE', says: `sews her in ${loop.seconds.toFixed(0)} s, costs ${loop.metres.toFixed(0)} m`, good: true, at: loop.at });
  moves.push({ id: 'still', key: 'STAND STILL', says: `at arm's length in ${inSeconds(gap, PACE.still / holdsFor(night, 'still')).toFixed(0)} s`, good: !loop && gap > 6 });
  moves.push({ id: 'run', key: 'RUN', says: `she runs too: ${inSeconds(gap, PACE.running).toFixed(0)} s if you stop` });
  if (night.snips > 0) moves.push({ id: 'snip', key: 'Q  CUT IT', says: `lose ${night.line.length.toFixed(0)} m, and she walks free`, good: !loop && gap < 3 });
  return moves;
}

// an older stretch of your own line, already behind her, close enough to step across
export function loopWithinReach(night, nan, reach = 4.5) {
  const { line, girl, house } = night;
  if (!line || nan?.mode !== 'line' || nan.s < 1) return null;
  const near = line.nearest(girl, nan.s - 0.4), metres = line.length - near.s;
  if (near.d > reach || metres < 4 || !clearBetween(girl, near, house.solids)) return null;
  return { at: { x: near.x, z: near.z }, metres, seconds: secondsSewnIn(metres, night) };
}
