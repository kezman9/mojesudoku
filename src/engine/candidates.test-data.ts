import type { CellIndex, Digit } from './board.ts';
import { ALL_DIGITS, maskOf, type CandidateGrid } from './candidates.ts';
import type { Elimination } from './step.ts';

const EMPTY_GRID: CandidateGrid = {
  cells: Array.from({ length: 81 }, () => 0 as const),
  candidates: Array.from({ length: 81 }, () => ALL_DIGITS),
};

/** Pusta plansza, w której podane pola mają tylko wymienionych kandydatów. */
export function gridWith(candidates: Record<CellIndex, Digit[]>): CandidateGrid {
  return {
    ...EMPTY_GRID,
    candidates: EMPTY_GRID.candidates.map(
      (mask, cell) => candidates[cell]?.reduce((union, digit) => union | maskOf(digit), 0) ?? mask,
    ),
  };
}

/** Skreśla cyfrę z podanych pól obszaru, zostawiając ją tylko w `places`. */
export function confine(
  digit: Digit,
  unit: readonly CellIndex[],
  places: readonly CellIndex[],
  grid = EMPTY_GRID,
): CandidateGrid {
  return {
    ...grid,
    candidates: grid.candidates.map((mask, cell) =>
      unit.includes(cell) && !places.includes(cell) ? mask & ~maskOf(digit) : mask,
    ),
  };
}

/** Skreślenia każdej z cyfr w każdym z pól, w kolejności pól. */
export const crossedOut = (cells: readonly CellIndex[], digits: readonly Digit[]): Elimination[] =>
  cells.flatMap((cell) => digits.map((digit) => ({ cell, digit })));
