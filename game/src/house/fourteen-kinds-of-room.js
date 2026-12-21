// What each room was for, and what was left standing in it when the house was shut. `wall` things stand with their
// backs to a wall, `mid` things in the open. A trailing number is how many.
export const ROOMS = {
  hall: { name: 'The Long Hall', floor: 'runner', paper: '#2c3338', wall: ['coats', 'console', 'clock', 'chair 2', 'trunk'], mid: [] },
  sewing: { name: 'Sewing Room', floor: 'boards', paper: '#3a3f3a', wall: ['cabinet', 'shelves', 'chair'], mid: ['treadle 4'] },
  cutting: { name: 'Cutting Room', floor: 'boards', paper: '#39393f', wall: ['bolts 2', 'cabinet', 'chair'], mid: ['cuttingtable'] },
  fitting: { name: 'Fitting Room', floor: 'carpet', paper: '#43363a', wall: ['mirror', 'screen', 'wardrobe', 'chair'], mid: ['form 3'] },
  dormitory: { name: 'Dormitory', floor: 'boards', paper: '#323b42', wall: ['bed 5', 'locker 2', 'trunk'], mid: [] },
  refectory: { name: 'Refectory', floor: 'tiles', paper: '#3b3a33', wall: ['dresser', 'chair 2'], mid: ['longtable'] },
  laundry: { name: 'Laundry', floor: 'tiles', paper: '#33403f', wall: ['copper', 'mangle', 'basket 2'], mid: ['sheetline 2'] },
  dye: { name: 'Dye House', floor: 'stone', paper: '#2f3a3c', wall: ['shelves', 'basket'], mid: ['vat 3'] },
  button: { name: 'Button Store', floor: 'boards', paper: '#3d3830', wall: ['drawers 3', 'shelves', 'stool'], mid: ['countertop'] },
  pattern: { name: 'Pattern Room', floor: 'boards', paper: '#38403a', wall: ['shelves 2', 'plans', 'chair'], mid: ['slopedesk 2'] },
  matron: { name: "Matron's Room", floor: 'carpet', paper: '#3f353c', wall: ['bed', 'desk', 'wardrobe', 'clock', 'stove'], mid: [] },
  sickroom: { name: 'Sick Room', floor: 'lino', paper: '#36423f', wall: ['bed 2', 'cabinet', 'basin'], mid: ['screenmid'] },
  schoolroom: { name: 'Schoolroom', floor: 'boards', paper: '#363d36', wall: ['blackboard', 'shelves', 'stove'], mid: ['pupildesk 4'] },
  chapel: { name: 'Chapel', floor: 'stone', paper: '#33363f', wall: ['lectern', 'candlestand 2'], mid: ['pew 3'] },
  linen: { name: 'Linen Store', floor: 'boards', paper: '#3b3f42', wall: ['shelves 2', 'basket', 'locker'], mid: ['dustsheet 2'] },
};
export const KINDS = Object.keys(ROOMS).filter((k) => k !== 'hall');
