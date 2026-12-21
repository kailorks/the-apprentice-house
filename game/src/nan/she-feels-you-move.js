// She is blind. The thread carries every step you take, so how fast she comes is up to you.
import { holdsFor } from './what-she-has-learned.js';

export const PACE = { still: 0.42, walking: 1.2, running: 2.15, startled: 2.4 };
const SECONDS_OF_STILLNESS_PER_LESSON = 14;

export function howFastSheComes(night, nan) {
  if (nan.startled > 0) return PACE.startled;
  if (night.girl.gait === 'running') return PACE.running;
  if (night.girl.stillFor > 0.7) return PACE.still / holdsFor(night, 'still');
  return PACE.walking;
}

export function noticeStillness(night, dt) {
  if (night.girl.stillFor < 0.7 || !night.nans.some((n) => n.mode === 'line')) return;
  night.stillness += dt;
  if (night.stillness > SECONDS_OF_STILLNESS_PER_LESSON) {
    night.stillness = 0;
    night.learn('still');
  }
}

export const MOODS = ['asleep', 'feeling', 'following', 'hurrying', 'reaching'];
export function moodOf(night, nan) {
  if (nan.mode === 'waiting') return 'asleep';
  if (nan.mode === 'sewn') return 'sewn in';
  if (nan.mode === 'loose') return 'loose';
  if (nan.reach > 0) return 'reaching';
  if (nan.stopped > 0) return nan.why;
  const pace = howFastSheComes(night, nan);
  return pace > 2 ? 'hurrying' : pace > 1 ? 'following' : 'feeling';
}
