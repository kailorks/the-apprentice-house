// From a plan's number to a whole floor: rooms, doors, walls, furniture, and proof that all of it can be walked.
import { seededChance } from '../night/seeded-chance.js';
import { cutTheFloor } from './cut-the-floor-into-rooms.js';
import { hangTheDoors } from './doors-that-make-loops.js';
import { Floor } from './find-a-way.js';
import { raiseTheWalls } from './raise-the-walls.js';
import { setTheFurniture } from './set-the-furniture.js';

export const PLANS = 48;

export function buildAHouse(plan) {
  for (let again = 0; again < 20; again++) {
    const chance = seededChance(plan * 101 + again * 7919), size = Math.min(2, Math.floor((plan - 1) / 16));
    const house = cutTheFloor(chance, size), doors = hangTheDoors(chance, house.rooms), hall = house.rooms[0];
    const frontDoor = { x: 0, z: hall.z, upright: true };
    const walls = raiseTheWalls(house, doors, frontDoor);
    let things = setTheFurniture(chance, house, doors, frontDoor), floor, inside = { x: 0.75, z: hall.z };
    for (;;) {
      floor = new Floor(house.width, house.depth, [...walls, ...things]);
      const from = floor.spread(inside), shut = doors.some((d) => from[floor.square(d)] > 200);
      if (!shut) {
        things.forEach((t) => { t.reached = t.keeps && from[floor.square(t.front)] < 200 && Math.hypot(floor.place(floor.square(t.front)).x - t.front.x, floor.place(floor.square(t.front)).z - t.front.z) < 0.45; });
        break;
      }
      if (!things.length) break;
      things = things.slice(0, -1);
    }
    if (things.filter((t) => t.reached).length < 9) continue;
    return { plan, ...house, doors, walls, things, floor, frontDoor, inside, solids: [...walls, ...things] };
  }
  throw new Error(`plan ${plan} would not stand`);
}
