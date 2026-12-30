import {
  BOXES,
  COLUMNS,
  DIGITS,
  ROWS,
  type Board,
  type CellIndex,
  type CellValue,
  type Digit,
} from './board.ts';
import type { Elimination, Step, UnitId } from './step.ts';

/** Zbiór cyfr: cyfrze `d` odpowiada bit `1 << d`. */
export type DigitMask = number;

/** Plansza z kandydatami. Wypełnione pole nie ma żadnych kandydatów. */
export interface CandidateGrid {
  readonly cells: Board;
  readonly candidates: readonly DigitMask[];
}

export interface Unit {
  readonly id: UnitId;
  readonly cells: readonly CellIndex[];
}

export const ALL_DIGITS: DigitMask = 0b11_1111_1110;

const unitsOf = (kind: UnitId['kind'], units: readonly (readonly CellIndex[])[]): Unit[] =>
  units.map((cells, index) => ({ id: { kind, index }, cells }));

export const ROW_UNITS: readonly Unit[] = unitsOf('row', ROWS);
export const COLUMN_UNITS: readonly Unit[] = unitsOf('column', COLUMNS);
export const BOX_UNITS: readonly Unit[] = unitsOf('box', BOXES);
/** Bloki są pierwsze, bo człowiekowi najłatwiej je przeszukać. */
export const UNITS: readonly Unit[] = [...BOX_UNITS, ...ROW_UNITS, ...COLUMN_UNITS];

/** Dla każdego pola: 20 innych pól z tego samego rzędu, kolumny lub bloku. */
export const PEERS: readonly (readonly CellIndex[])[] = Array.from({ length: 81 }, (_, cell) => {
  const around = UNITS.filter((unit) => unit.cells.includes(cell)).flatMap((unit) => unit.cells);
  return [...new Set(around)].filter((peer) => peer !== cell).sort((a, b) => a - b);
});

export const maskOf = (digit: Digit): DigitMask => 1 << digit;

export const digitsIn = (mask: DigitMask): Digit[] =>
  DIGITS.filter((digit) => (mask & maskOf(digit)) !== 0);

export function countBits(mask: DigitMask): number {
  let count = 0;
  for (let rest = mask; rest !== 0; rest &= rest - 1) count++;
  return count;
}

/** Wylicza kandydatów z samych cyfr na planszy. */
export function createCandidateGrid(board: Board): CandidateGrid {
  return {
    cells: board,
    candidates: board.map((value, cell) => {
      if (value !== 0) return 0;
      let mask = ALL_DIGITS;
      for (const peer of PEERS[cell]!) mask &= ~(1 << board[peer]!);
      return mask;
    }),
  };
}

/** Zwraca planszę po wykonaniu kroku. Podana plansza się nie zmienia. */
export function applyStep(grid: CandidateGrid, step: Step): CandidateGrid {
  const cells: CellValue[] = [...grid.cells];
  const candidates = [...grid.candidates];
  for (const { cell, digit } of step.eliminations) {
    candidates[cell]! &= ~maskOf(digit);
  }
  for (const { cell, digit } of step.placements) {
    cells[cell] = digit;
    candidates[cell] = 0;
    for (const peer of PEERS[cell]!) candidates[peer]! &= ~maskOf(digit);
  }
  return { cells, candidates };
}

/** Pola z podanych, w których kandydatem jest choć jedna z cyfr. */
export function cellsWith(
  grid: CandidateGrid,
  cells: readonly CellIndex[],
  mask: DigitMask,
): CellIndex[] {
  return cells.filter((cell) => (grid.candidates[cell]! & mask) !== 0);
}

/** Skreślenia cyfr z podanych pól, tylko tam, gdzie te cyfry są jeszcze kandydatami. */
export function eliminate(
  grid: CandidateGrid,
  cells: readonly CellIndex[],
  mask: DigitMask,
): Elimination[] {
  return cells.flatMap((cell) =>
    digitsIn(grid.candidates[cell]! & mask).map((digit) => ({ cell, digit })),
  );
}

/** Numery pól obszaru (0–8), w których cyfra jest kandydatem, jako bity. */
export function placesIn(grid: CandidateGrid, cells: readonly CellIndex[], digit: Digit): number {
  let places = 0;
  for (let i = 0; i < cells.length; i++) {
    if ((grid.candidates[cells[i]!]! & maskOf(digit)) !== 0) places |= 1 << i;
  }
  return places;
}

export interface ClosedGroup {
  /** Numery wybranych masek, rosnąco. */
  members: number[];
  /** Suma ich bitów. */
  union: number;
}

/**
 * Wybiera po `size` masek, które mają razem dokładnie `size` bitów. Pomija maski z jednym bitem,
 * bo takie miejsca znajdują prostsze techniki.
 *
 * To wspólna zasada grup i wzorców na liniach: tyle samo pól co cyfr, miejsc co cyfr
 * albo kolumn co rzędów.
 */
export function closedGroups(masks: readonly number[], size: number): ClosedGroup[] {
  const groups: ClosedGroup[] = [];
  const extend = (members: number[], union: number, from: number): void => {
    if (members.length === size) {
      if (countBits(union) === size) groups.push({ members, union });
      return;
    }
    for (let i = from; i < masks.length; i++) {
      const wider = union | masks[i]!;
      if (countBits(masks[i]!) < 2 || countBits(wider) > size) continue;
      extend([...members, i], wider, i + 1);
    }
  };
  extend([], 0, 0);
  return groups;
}
