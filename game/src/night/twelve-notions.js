// After each night Ida picks one of three notions from the workbasket and carries it for the rest of the story.
export const NOTIONS = [
  { id: 'waxed', name: 'Waxed Thread', does: '8 m more on the bobbin', fit: (k) => { k.bobbin += 8; } },
  { id: 'cells', name: 'Good Cells', does: 'the torch burns a third slower', fit: (k) => { k.cells *= 0.67; } },
  { id: 'thimble', name: 'Silver Thimble', does: 'her first touch each night slips off', fit: (k) => { k.thimbles += 1; } },
  { id: 'soles', name: 'Felt Soles', does: 'running shakes the thread no more than walking', fit: (k) => { k.softSoles = true; } },
  { id: 'pins', name: 'Paper of Pins', does: '3 more pins', fit: (k) => { k.pins += 3; } },
  { id: 'snips', name: 'Second Snips', does: '1 more cut', fit: (k) => { k.snips += 1; } },
  { id: 'chalk', name: "Tailor's Chalk", does: 'the way to the front door is marked on the floor', fit: (k) => { k.chalk = true; } },
  { id: 'stays', name: 'Loosened Stays', does: 'half as much breath again', fit: (k) => { k.breath *= 1.5; } },
  { id: 'hands', name: 'Quick Hands', does: 'drawers take half as long', fit: (k) => { k.search *= 0.5; } },
  { id: 'magnet', name: 'Horseshoe Magnet', does: 'pins come back when she draws them out', fit: (k) => { k.magnet = true; } },
  { id: 'rhyme', name: 'The Rhyme Backwards', does: 'she wakes 12 seconds later', fit: (k) => { k.late += 12; } },
  { id: 'bell', name: 'Hem Weight', does: 'plucking no longer startles her', fit: (k) => { k.softPluck = true; } },
];
export const emptyKit = () => ({ bobbin: 0, cells: 1, thimbles: 0, softSoles: false, pins: 0, snips: 0, chalk: false, breath: 1, search: 1, magnet: false, late: 0, softPluck: false });
export function kitFrom(ids = []) {
  const kit = emptyKit();
  for (const id of ids) NOTIONS.find((n) => n.id === id)?.fit(kit);
  return kit;
}
