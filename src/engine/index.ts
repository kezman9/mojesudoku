/** Solvery, klasyfikator trudności i generator. Opis: docs/SILNIK.md */
export {
  BOXES,
  boxOf,
  columnOf,
  COLUMNS,
  DIGITS,
  formatBoard,
  isSolved,
  parseBoard,
  rowOf,
  ROWS,
} from './board.ts';
export type { Board, CellIndex, CellValue, Digit } from './board.ts';
export { findSolutions } from './bruteforce.ts';
export { createRandom, randomInt, shuffle } from './random.ts';
export type { Random } from './random.ts';
export { applyTransform, randomTransform } from './transform.ts';
export type { Transform } from './transform.ts';
