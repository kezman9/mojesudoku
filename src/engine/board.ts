export type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
/** Zawartość pola: cyfra albo 0, gdy pole jest puste. */
export type CellValue = 0 | Digit;
/** Numer pola 0–80, liczony rzędami od lewego górnego rogu. */
export type CellIndex = number;
/** 81 pól w kolejności `CellIndex`. */
export type Board = readonly CellValue[];

export const DIGITS: readonly Digit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const rowOf = (cell: CellIndex): number => Math.floor(cell / 9);
export const columnOf = (cell: CellIndex): number => cell % 9;
export const boxOf = (cell: CellIndex): number =>
  Math.floor(rowOf(cell) / 3) * 3 + Math.floor(columnOf(cell) / 3);

const CELLS: readonly CellIndex[] = Array.from({ length: 81 }, (_, cell) => cell);

const unitsBy = (unitOf: (cell: CellIndex) => number): readonly (readonly CellIndex[])[] =>
  Array.from({ length: 9 }, (_, unit) => CELLS.filter((cell) => unitOf(cell) === unit));

export const ROWS = unitsBy(rowOf);
export const COLUMNS = unitsBy(columnOf);
export const BOXES = unitsBy(boxOf);

/** Czyta 81 znaków: cyfry oraz `.` lub `0` jako puste pola. Odstępy i nowe linie pomija. */
export function parseBoard(text: string): Board {
  const symbols = text.replace(/\s/g, '');
  if (!/^[0-9.]{81}$/.test(symbols)) {
    throw new Error(`Invalid board, expected 81 digits or dots: "${text}"`);
  }
  return Array.from(symbols, (symbol) => (symbol === '.' ? 0 : Number(symbol)) as CellValue);
}

/** Odwrotność `parseBoard`: 81 znaków, puste pola jako `.`. */
export function formatBoard(board: Board): string {
  return board.map((value) => (value === 0 ? '.' : value)).join('');
}

/** Czy plansza jest pełna, a każdy rząd, kolumna i blok zawiera wszystkie cyfry. */
export function isSolved(board: Board): boolean {
  return [...ROWS, ...COLUMNS, ...BOXES].every((unit) =>
    DIGITS.every((digit) => unit.some((cell) => board[cell] === digit)),
  );
}
