import type { CellIndex } from '../board.ts';
import {
  BOX_UNITS,
  cellsWith,
  COLUMN_UNITS,
  digitsIn,
  eliminate,
  maskOf,
  ROW_UNITS,
  type CandidateGrid,
  type DigitMask,
  type Unit,
} from '../candidates.ts';
import type { Technique } from './technique.ts';

interface Crossing {
  source: Unit;
  target: Unit;
  /** Trzy pola wspólne dla obu obszarów. */
  shared: readonly CellIndex[];
  sourceRest: readonly CellIndex[];
  targetRest: readonly CellIndex[];
}

const crossing = (source: Unit, target: Unit): Crossing => ({
  source,
  target,
  shared: source.cells.filter((cell) => target.cells.includes(cell)),
  sourceRest: source.cells.filter((cell) => !target.cells.includes(cell)),
  targetRest: target.cells.filter((cell) => !source.cells.includes(cell)),
});

const LINES = [...ROW_UNITS, ...COLUMN_UNITS];

/** Najpierw cyfra zamknięta w bloku, potem zamknięta w rzędzie lub kolumnie. */
const CROSSINGS: readonly Crossing[] = [
  ...BOX_UNITS.flatMap((box) => LINES.map((line) => crossing(box, line))),
  ...BOX_UNITS.flatMap((box) => LINES.map((line) => crossing(line, box))),
].filter(({ shared }) => shared.length > 0);

/** Wszystkie cyfry, które są kandydatami choć w jednym z pól. */
function digitsAmong(grid: CandidateGrid, cells: readonly CellIndex[]): DigitMask {
  let mask = 0;
  for (const cell of cells) mask |= grid.candidates[cell]!;
  return mask;
}

/**
 * Wszystkie miejsca na cyfrę w jednym obszarze leżą też w drugim, więc w pozostałych
 * polach drugiego jej nie ma. W `units` pierwszy jest obszar, w którym cyfra jest zamknięta.
 */
export const lockedCandidates: Technique = (grid) => {
  for (const { source, target, shared, sourceRest, targetRest } of CROSSINGS) {
    const locked = digitsAmong(grid, shared) & ~digitsAmong(grid, sourceRest);
    const [digit] = digitsIn(locked & digitsAmong(grid, targetRest));
    if (digit === undefined) continue;
    return {
      technique: 'lockedCandidates',
      cells: cellsWith(grid, shared, maskOf(digit)),
      digits: [digit],
      units: [source.id, target.id],
      placements: [],
      eliminations: eliminate(grid, targetRest, maskOf(digit)),
    };
  }
  return null;
};
