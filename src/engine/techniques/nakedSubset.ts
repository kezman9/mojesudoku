import { closedGroups, digitsIn, eliminate, UNITS, type CandidateGrid } from '../candidates.ts';
import type { Step, TechniqueId } from '../step.ts';

/** `size` pól jednego obszaru ma razem tylko `size` cyfr, więc nie ma ich w pozostałych polach. */
export function findNakedSubset(
  grid: CandidateGrid,
  technique: TechniqueId,
  size: number,
): Step | null {
  for (const unit of UNITS) {
    const masks = unit.cells.map((cell) => grid.candidates[cell]!);
    for (const { members, union } of closedGroups(masks, size)) {
      const cells = members.map((i) => unit.cells[i]!);
      const others = unit.cells.filter((cell) => !cells.includes(cell));
      const eliminations = eliminate(grid, others, union);
      if (eliminations.length === 0) continue;
      return {
        technique,
        cells,
        digits: digitsIn(union),
        units: [unit.id],
        placements: [],
        eliminations,
      };
    }
  }
  return null;
}
