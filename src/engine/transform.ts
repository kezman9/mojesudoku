import { columnOf, DIGITS, rowOf, type Board, type Digit } from './board.ts';
import { randomInt, shuffle, type Random } from './random.ts';

/** Przekształcenie, które nie zmienia liczby rozwiązań ani poziomu planszy. */
export interface Transform {
  /** Pod indeksem `cyfra - 1` jest cyfra, która ją zastępuje. */
  digits: readonly Digit[];
  /** Pod numerem nowego rzędu jest numer rzędu źródłowego. */
  rows: readonly number[];
  /** Pod numerem nowej kolumny jest numer kolumny źródłowej. */
  columns: readonly number[];
  /** Czy przed przestawieniem zamienić rzędy z kolumnami. */
  transpose: boolean;
}

/** Od kolejności losowań zależą codzienne wyzwania, więc po ich publikacji nie wolno jej zmieniać. */
export function randomTransform(random: Random): Transform {
  return {
    digits: shuffle(random, DIGITS),
    rows: shuffleLines(random),
    columns: shuffleLines(random),
    transpose: randomInt(random, 2) === 1,
  };
}

/** Przestawia pasy oraz linie wewnątrz każdego pasa. */
function shuffleLines(random: Random): number[] {
  return shuffle(random, [0, 1, 2]).flatMap((band) =>
    shuffle(random, [0, 1, 2]).map((line) => band * 3 + line),
  );
}

/** To samo przekształcenie można zastosować do planszy i do jej rozwiązania. */
export function applyTransform(board: Board, transform: Transform): Board {
  return board.map((_, cell) => {
    const row = transform.rows[rowOf(cell)]!;
    const column = transform.columns[columnOf(cell)]!;
    const value = board[transform.transpose ? column * 9 + row : row * 9 + column]!;
    return value === 0 ? 0 : transform.digits[value - 1]!;
  });
}
