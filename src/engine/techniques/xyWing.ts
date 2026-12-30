import { countBits, digitsIn, eliminate, PEERS, UNITS } from '../candidates.ts';
import type { CellIndex } from '../board.ts';
import type { UnitId } from '../step.ts';
import type { Technique } from './technique.ts';

const sharedUnit = (a: CellIndex, b: CellIndex): UnitId =>
  UNITS.find((unit) => unit.cells.includes(a) && unit.cells.includes(b))!.id;

/**
 * Pole środkowe ma cyfry X i Y, a dwa pola, które widzi, mają XZ i YZ. Cokolwiek trafi do środka,
 * w jednym ze skrzydeł będzie Z, więc nie ma go w polach, które widzą oba skrzydła.
 * W `cells` pierwszy jest środek, a w `digits` kolejno X, Y i Z.
 */
export const xyWing: Technique = (grid) => {
  const pairs = grid.candidates.flatMap((mask, cell) => (countBits(mask) === 2 ? [cell] : []));
  for (const pivot of pairs) {
    const pivotMask = grid.candidates[pivot]!;
    const wings = pairs.filter(
      (cell) =>
        PEERS[pivot]!.includes(cell) && countBits(grid.candidates[cell]! & pivotMask) === 1,
    );
    const wingPairs = wings.flatMap((first, i) =>
      wings.slice(i + 1).map((second) => [first, second] as const),
    );
    for (const [first, second] of wingPairs) {
      const firstMask = grid.candidates[first]!;
      const secondMask = grid.candidates[second]!;
      const common = firstMask & secondMask;
      // Skrzydła mają wspólną cyfrę spoza środka, a z nim dzielą dwie różne.
      if (countBits(common) !== 1 || (common & pivotMask) !== 0) continue;
      const seenByBoth = PEERS[first]!.filter((cell) => PEERS[second]!.includes(cell));
      const eliminations = eliminate(grid, seenByBoth, common);
      if (eliminations.length === 0) continue;
      return {
        technique: 'xyWing',
        cells: [pivot, first, second],
        digits: [pivotMask & firstMask, pivotMask & secondMask, common].flatMap(digitsIn),
        units: [sharedUnit(pivot, first), sharedUnit(pivot, second)],
        placements: [],
        eliminations,
      };
    }
  }
  return null;
};
