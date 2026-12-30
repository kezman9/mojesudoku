import { countBits, digitsIn } from '../candidates.ts';
import type { Technique } from './technique.ts';

/** Do pola pasuje już tylko jedna cyfra. */
export const nakedSingle: Technique = (grid) => {
  const cell = grid.candidates.findIndex((mask) => countBits(mask) === 1);
  if (cell === -1) return null;
  const digit = digitsIn(grid.candidates[cell]!)[0]!;
  return {
    technique: 'nakedSingle',
    cells: [cell],
    digits: [digit],
    units: [],
    placements: [{ cell, digit }],
    eliminations: [],
  };
};
