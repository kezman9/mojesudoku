import {
  applyTransform,
  findSolutions,
  parseBoard,
  randomInt,
  randomTransform,
  type Board,
  type GeneratedPuzzle,
  type Level,
  type Random,
} from '#engine';
import { BANK_V1 } from './bank.v1.ts';

/** Losuje planszę z banku i przekształca ją tak, że wygląda jak nowa. */
export function puzzleFromBank(level: Level, random: Random): GeneratedPuzzle {
  const puzzles = BANK_V1[level];
  const picked = parseBoard(puzzles[randomInt(random, puzzles.length)]!);
  return withSolution(level, applyTransform(picked, randomTransform(random)))!;
}

/** Dołącza rozwiązanie. Plansza, która nie ma dokładnie jednego, daje `null`. */
export function withSolution(level: Level, puzzle: Board): GeneratedPuzzle | null {
  const [solution, another] = findSolutions(puzzle);
  if (solution === undefined || another !== undefined) return null;
  return { level, puzzle, solution };
}
