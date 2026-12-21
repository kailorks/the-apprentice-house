// One quiet line at a time, for things you would otherwise only hear.
import { FINDS } from '../play/search-the-drawers.js';
import { TRICKS } from '../nan/what-she-has-learned.js';

const LINES = {
  'takes-the-end': (n) => (n.nan.order ? 'Another pair of hands has taken up the line.' : 'Something has taken up the other end of your thread.'),
  'sewn-in': (n) => `You close the loop behind her. ${n.metres.toFixed(0)} m of thread, and she is sewn in it.`,
  'loop-wound-in': () => 'You cross your own line. The loop winds back in, and she is that much nearer.',
  unpicked: () => 'She has unpicked herself.',
  snipped: () => 'You cut the thread. She can walk anywhere now.',
  'tied-on': () => 'Tied on. She has to come back to the line.',
  'end-of-the-thread': () => 'That is the end of the thread.',
  learned: (n) => `She is learning ${TRICKS[n.trick].name.toLowerCase()}: she ${TRICKS[n.trick].effect}.`,
  found: (n) => (n.what === 'tape' ? `${n.tape.name}, ${n.tape.note}.` : `Found ${FINDS[n.what]}.`),
  missed: () => 'Her hands close on nothing.',
  'black-thread': () => 'A black thread snaps at your ankle. She felt that.',
  'wire-unpicked': () => 'You unpick the black thread. She does not feel it.',
  'wound-in': () => 'She winds, and you come with it.',
  pricked: () => 'She finds the pin.',
  'covers-her-face': () => 'She lets go to cover her face.',
  thimble: () => 'Her fingers slip on the silver thimble.',
  'torch-dead': () => 'The torch is dead.',
};

export class Sayings {
  constructor() {
    this.until = 0;
    this.words = '';
  }

  hear(news) {
    const line = LINES[news.what]?.(news);
    if (!line || (news.what === 'learned' && performance.now() < this.until - 2200)) return;
    this.words = line;
    this.until = performance.now() + 3800;
  }

  say(words, ms = 4500) {
    this.words = words;
    this.until = performance.now() + ms;
  }

  now = () => (performance.now() < this.until ? this.words : '');
}
