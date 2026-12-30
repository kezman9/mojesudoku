import { cellsWith, digitsIn, maskOf, UNITS } from '../candidates.ts';
import type { Technique } from './technique.ts';

/** W rzędzie, kolumnie lub bloku cyfra pasuje już tylko do jednego pola. */
export const hiddenSingle: Technique = (grid) => {
  for (const unit of UNITS) {
    let once = 0;
    let repeated = 0;
    for (const cell of unit.cells) {
      repeated |= once & grid.candidates[cell]!;
      once |= grid.candidates[cell]!;
    }
    const [digit] = digitsIn(once & ~repeated);
    if (digit === undefined) continue;
    const cell = cellsWith(grid, unit.cells, maskOf(digit))[0]!;
    return {
      technique: 'hiddenSingle',
      cells: [cell],
      digits: [digit],
      units: [unit.id],
      placements: [{ cell, digit }],
      eliminations: [],
    };
  }
  return null;
};
