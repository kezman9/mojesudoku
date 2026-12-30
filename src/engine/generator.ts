import { BOXES, DIGITS, type Board, type CellValue } from './board.ts';
import { findSolutions } from './bruteforce.ts';
import { solveLogically, type Level } from './logic.ts';
import { shuffle, type Random } from './random.ts';

/** Najmniejsza liczba cyfr startowych na poziomie. To wygoda gracza, a nie kryterium trudności. */
export const MIN_GIVENS: Readonly<Record<Level, number>> = {
  easy: 38,
  medium: 32,
  hard: 0,
  expert: 0,
  master: 0,
  extreme: 0,
};

export interface GeneratedPuzzle {
  level: Level;
  puzzle: Board;
  solution: Board;
}

/** Losuje pełną, poprawną planszę. */
export function randomSolution(random: Random): Board {
  // Bloki na przekątnej nie wpływają na siebie, więc można je wypełnić dowolnie.
  const start: CellValue[] = Array.from({ length: 81 }, () => 0);
  for (const box of [0, 4, 8]) {
    shuffle(random, DIGITS).forEach((digit, i) => (start[BOXES[box]![i]!] = digit));
  }
  return findSolutions(start, 1)[0]!;
}

/** Jedna próba: usuwa cyfry, dopóki techniki poziomu wystarczają. Nietrafiony poziom daje `null`. */
export function tryGenerate(random: Random, level: Level): GeneratedPuzzle | null {
  const solution = randomSolution(random);
  const puzzle = [...solution];
  let givens = 81;
  for (const cell of shuffle(random, [...solution.keys()])) {
    if (givens <= MIN_GIVENS[level]) break;
    puzzle[cell] = 0;
    if (solveLogically(puzzle, level).solved) givens--;
    else puzzle[cell] = solution[cell]!;
  }
  if (solveLogically(puzzle, level).level !== level) return null;
  // Niezależne potwierdzenie: solver logiczny nie powinien ukończyć planszy niejednoznacznej.
  return findSolutions(puzzle).length === 1 ? { level, puzzle, solution } : null;
}

/** Próbuje aż do skutku. Najwyższe poziomy mogą trwać długo, więc nie wywołuj tego w wątku ekranu. */
export function generatePuzzle(random: Random, level: Level): GeneratedPuzzle {
  for (;;) {
    const generated = tryGenerate(random, level);
    if (generated !== null) return generated;
  }
}
