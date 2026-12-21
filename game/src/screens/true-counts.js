// Every number the game says about itself is counted here from the real lists.
import { PLANS } from '../house/build-a-house.js';
import { KINDS } from '../house/fourteen-kinds-of-room.js';
import { TEMPERS } from '../nan/six-tempers.js';
import { NIGHTS } from '../night/every-night-there-is.js';
import { NAME_TAPES } from '../night/thirty-six-name-tapes.js';
import { NOTIONS } from '../night/twelve-notions.js';
import { STITCH_MARKS } from '../night/three-stitches-for-a-night.js';
import { STORY } from '../night/twelve-nights-of-the-story.js';

export const COUNTS = { plans: PLANS, tempers: TEMPERS.length, nights: NIGHTS, rooms: KINDS.length, names: NAME_TAPES.length, notions: NOTIONS.length, stitches: NIGHTS * STITCH_MARKS.length, story: STORY.length };
export const countsInWords = () => `${COUNTS.plans} floors × ${COUNTS.tempers} tempers = ${COUNTS.nights} nights, every one walked out of alive · ${COUNTS.rooms} kinds of room · ${COUNTS.names} names · ${COUNTS.notions} notions`;
