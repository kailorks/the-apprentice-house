// 48 floor plans, 6 tempers: 288 nights. Any of them can be drawn on its own, and one is everybody's tonight.
import { PLANS } from '../house/build-a-house.js';
import { TEMPERS } from '../nan/six-tempers.js';

export const NIGHTS = PLANS * TEMPERS.length;
export const nightNumbered = (n) => ({ number: n, plan: ((n - 1) % PLANS) + 1, temper: TEMPERS[Math.floor((n - 1) / PLANS)].id, tapes: 3, knows: {}, name: `Night ${n}` });
export const tonight = (date = new Date()) => {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return { ...nightNumbered(((day * 131) % NIGHTS) + 1), name: "Tonight's House", daily: day };
};
