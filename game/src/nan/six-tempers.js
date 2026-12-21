// Nan is not the same every night. Each temper changes one rule, and each asks for a different way out.
export const TEMPERS = [
  { id: 'patient', name: 'Patient', says: 'She takes her time. So can you.' },
  { id: 'quick', name: 'Quick Fingers', says: 'She unpicks a loop in half the time.', unpicks: 0.5 },
  { id: 'winding', name: 'Winding', says: 'Every so often she winds in, and you come with it.', winds: 9 },
  { id: 'strung', name: 'Strung', says: 'She has tied black threads across the doorways. Look before you step.', wires: 4 },
  { id: 'thin', name: 'Thin Thread', says: 'A short bobbin tonight, and spare ones hidden in the rooms.', bobbin: 0.66, spares: 3 },
  { id: 'two', name: 'Two Pairs of Hands', says: 'One of them follows the other.', hands: 2 },
];
export const temperOf = (id) => TEMPERS.find((t) => t.id === id) || TEMPERS[0];
