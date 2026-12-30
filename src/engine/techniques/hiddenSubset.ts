import { DIGITS } from '../board.ts';
import {
  ALL_DIGITS,
  closedGroups,
  eliminate,
  maskOf,
  placesIn,
  UNITS,
  type CandidateGrid,
} from '../candidates.ts';
import type { Step, TechniqueId } from '../step.ts';

/** `size` cyfr mieści się w obszarze tylko w `size` polach, więc nie ma tam innych cyfr. */
export function findHiddenSubset(
  grid: CandidateGrid,
  technique: TechniqueId,
  size: number,
): Step | null {
  for (const unit of UNITS) {
    const places = DIGITS.map((digit) => placesIn(grid, unit.cells, digit));
    for (const { members, union } of closedGroups(places, size)) {
      const digits = members.map((i) => DIGITS[i]!);
      const mask = digits.reduce((sum, digit) => sum | maskOf(digit), 0);
      const cells = unit.cells.filter((_, i) => (union & (1 << i)) !== 0);
      const eliminations = eliminate(grid, cells, ALL_DIGITS & ~mask);
      if (eliminations.length === 0) continue;
      return { technique, cells, digits, units: [unit.id], placements: [], eliminations };
    }
  }
  return null;
}
