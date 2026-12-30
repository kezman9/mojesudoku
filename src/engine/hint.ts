import type { Board } from './board.ts';
import {
  applyStep,
  cellsWith,
  createCandidateGrid,
  maskOf,
  UNITS,
  type CandidateGrid,
} from './candidates.ts';
import { nextStep } from './logic.ts';
import type { Step, UnitId } from './step.ts';

/**
 * Najkrótsze znane rozumowanie prowadzące do najbliższej cyfry, którą da się wpisać. Cyfrę wpisuje
 * ostatni krok, a wszystkie wcześniejsze są mu potrzebne. Bez takiej cyfry zwraca `null`.
 */
export function stepsToNextDigit(board: Board): Step[] | null {
  const start = createCandidateGrid(board);
  const steps: Step[] = [];
  let grid = start;
  while (steps.at(-1)?.placements.length !== 1) {
    const step = nextStep(grid);
    if (step === null) return null;
    steps.push(step);
    grid = applyStep(grid, step);
  }
  // Solver skreśla wszystko, co potrafi, więc część kroków może nie mieć związku z tą cyfrą.
  for (let i = steps.length - 2; i >= 0; i--) {
    const shorter = steps.filter((_, index) => index !== i);
    if (isValidSequence(start, shorter)) steps.splice(i, 1);
  }
  return steps;
}

function isValidSequence(start: CandidateGrid, steps: readonly Step[]): boolean {
  let grid = start;
  return steps.every((step) => {
    const holds = stepHolds(grid, step);
    grid = applyStep(grid, step);
    return holds;
  });
}

/** Czy wzorzec opisany krokiem występuje na tej planszy. */
export function stepHolds(grid: CandidateGrid, step: Step): boolean {
  const { cells, digits, units } = step;
  /** Czy w obszarze cyfry kroku mieszczą się tylko w polach wzorca. */
  const confinedIn = (unit: UnitId): boolean => {
    const mask = digits.reduce((sum, digit) => sum | maskOf(digit), 0);
    return cellsWith(grid, cellsOf(unit), mask).every((cell) => cells.includes(cell));
  };
  /** Czy pole nie ma innych kandydatów niż podane. */
  const hasOnly = (cell: number, allowed: Step['digits']): boolean =>
    allowed.reduce((mask, digit) => mask & ~maskOf(digit), grid.candidates[cell]!) === 0;

  switch (step.technique) {
    case 'hiddenSingle':
    case 'lockedCandidates':
    case 'hiddenPair':
    case 'hiddenTriple':
      return confinedIn(units[0]!);
    case 'nakedSingle':
    case 'nakedPair':
    case 'nakedTriple':
      return cells.every((cell) => hasOnly(cell, digits));
    case 'xWing':
    case 'swordfish':
      return units.slice(0, units.length / 2).every(confinedIn);
    case 'xyWing': {
      const [pivot, first, second] = cells as [number, number, number];
      const [x, y, z] = digits as [Step['digits'][0], Step['digits'][0], Step['digits'][0]];
      return hasOnly(pivot, [x, y]) && hasOnly(first, [x, z]) && hasOnly(second, [y, z]);
    }
  }
}

const cellsOf = ({ kind, index }: UnitId): readonly number[] =>
  UNITS.find((unit) => unit.id.kind === kind && unit.id.index === index)!.cells;
