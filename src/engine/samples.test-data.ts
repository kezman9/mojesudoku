import { BOXES, DIGITS, type Board, type CellValue } from './board.ts';
import { findSolutions } from './bruteforce.ts';
import { shuffle, type Random } from './random.ts';

/** Plansza z jednym rozwiązaniem, wspólna dla testów silnika. */
export const PUZZLE =
  '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79';
export const SOLUTION =
  '534678912672195348198342567859761423426853791713924856961537284287419635345286179';

/** Losowa plansza z jednym rozwiązaniem, w której żadna cyfra startowa nie jest zbędna. */
export function randomPuzzle(random: Random): { puzzle: Board; solution: Board } {
  // Bloki na przekątnej nie wpływają na siebie, więc można je wypełnić dowolnie.
  const seedBoard: CellValue[] = Array.from({ length: 81 }, () => 0);
  for (const box of [0, 4, 8]) {
    shuffle(random, DIGITS).forEach((digit, i) => (seedBoard[BOXES[box]![i]!] = digit));
  }
  const solution = findSolutions(seedBoard, 1)[0]!;
  const puzzle = [...solution];
  for (const cell of shuffle(random, [...solution.keys()])) {
    puzzle[cell] = 0;
    if (findSolutions(puzzle).length > 1) puzzle[cell] = solution[cell]!;
  }
  return { puzzle, solution };
}
