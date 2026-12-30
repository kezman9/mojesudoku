import { isSolved, type Board } from './board.ts';
import { applyStep, createCandidateGrid, type CandidateGrid } from './candidates.ts';
import type { Step } from './step.ts';
import { hiddenPair } from './techniques/hiddenPair.ts';
import { hiddenSingle } from './techniques/hiddenSingle.ts';
import { hiddenTriple } from './techniques/hiddenTriple.ts';
import { lockedCandidates } from './techniques/lockedCandidates.ts';
import { nakedPair } from './techniques/nakedPair.ts';
import { nakedSingle } from './techniques/nakedSingle.ts';
import { nakedTriple } from './techniques/nakedTriple.ts';
import { swordfish } from './techniques/swordfish.ts';
import type { Technique } from './techniques/technique.ts';
import { xWing } from './techniques/xWing.ts';
import { xyWing } from './techniques/xyWing.ts';

/** Poziomy trudności od najłatwiejszego. */
export const LEVELS = ['easy', 'medium', 'hard', 'expert', 'master', 'extreme'] as const;
export type Level = (typeof LEVELS)[number];

/** Techniki, które dochodzą na każdym poziomie, od najłatwiejszej. */
export const LEVEL_TECHNIQUES: Readonly<Record<Level, readonly Technique[]>> = {
  easy: [hiddenSingle],
  medium: [nakedSingle],
  hard: [lockedCandidates, nakedPair, hiddenPair],
  expert: [nakedTriple, hiddenTriple],
  master: [xWing],
  extreme: [swordfish, xyWing],
};

export interface LogicResult {
  solved: boolean;
  /** Plansza po ostatnim kroku. */
  board: Board;
  steps: Step[];
  /** Najwyższy poziom, którego technika była potrzebna. */
  level: Level;
}

/**
 * Rozwiązuje planszę bez zgadywania, technikami do poziomu `maxLevel` włącznie.
 * Za każdym razem wybiera najłatwiejszą technikę, która coś daje.
 */
export function solveLogically(board: Board, maxLevel: Level = 'extreme'): LogicResult {
  const allowed = LEVELS.slice(0, LEVELS.indexOf(maxLevel) + 1);
  const steps: Step[] = [];
  let grid = createCandidateGrid(board);
  let hardest = 0;
  for (;;) {
    const next = findStep(grid, allowed);
    if (next === null) break;
    steps.push(next.step);
    hardest = Math.max(hardest, LEVELS.indexOf(next.level));
    grid = applyStep(grid, next.step);
  }
  return { solved: isSolved(grid.cells), board: grid.cells, steps, level: LEVELS[hardest]! };
}

function findStep(
  grid: CandidateGrid,
  levels: readonly Level[],
): { step: Step; level: Level } | null {
  for (const level of levels) {
    for (const technique of LEVEL_TECHNIQUES[level]) {
      const step = technique(grid);
      if (step !== null) return { step, level };
    }
  }
  return null;
}

/** Najłatwiejszy krok, który coś daje na tej planszy. */
export const nextStep = (grid: CandidateGrid): Step | null => findStep(grid, LEVELS)?.step ?? null;

/**
 * Najniższy poziom, którego techniki wystarczają do rozwiązania planszy, albo `null`,
 * gdy nie wystarczają wszystkie.
 *
 * Solver sięga po wyższy poziom dopiero wtedy, gdy niższe nic nie dają, więc najtrudniejszy
 * użyty krok wyznacza poziom planszy.
 */
export function classify(board: Board): Level | null {
  const { solved, level } = solveLogically(board);
  return solved ? level : null;
}
