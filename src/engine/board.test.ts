import { describe, expect, it } from 'vitest';
import {
  BOXES,
  boxOf,
  columnOf,
  COLUMNS,
  formatBoard,
  isSolved,
  parseBoard,
  rowOf,
  ROWS,
} from './board.ts';
import { PUZZLE, SOLUTION } from './samples.test-data.ts';

describe('zapis tekstowy', () => {
  it('odczytuje i zapisuje tę samą planszę', () => {
    expect(formatBoard(parseBoard(PUZZLE))).toBe(PUZZLE);
  });

  it('przyjmuje zera jako puste pola i pomija odstępy', () => {
    const text = PUZZLE.replaceAll('.', '0').replace(/.{9}/g, '$&\n ');
    expect(parseBoard(text)).toEqual(parseBoard(PUZZLE));
  });

  it.each([
    ['za krótka', PUZZLE.slice(1)],
    ['za długa', `${PUZZLE}1`],
    ['obcy znak', PUZZLE.replace('5', 'x')],
  ])('odrzuca planszę: %s', (_name, text) => {
    expect(() => parseBoard(text)).toThrow('Invalid board');
  });
});

describe('geometria', () => {
  it('wskazuje rząd, kolumnę i blok pola', () => {
    // Pole 50 leży w szóstym rzędzie i szóstej kolumnie, w środkowym bloku.
    expect([rowOf(50), columnOf(50), boxOf(50)]).toEqual([5, 5, 4]);
    expect(ROWS[5]).toEqual([45, 46, 47, 48, 49, 50, 51, 52, 53]);
    expect(COLUMNS[5]).toEqual([5, 14, 23, 32, 41, 50, 59, 68, 77]);
    expect(BOXES[4]).toEqual([30, 31, 32, 39, 40, 41, 48, 49, 50]);
  });
});

describe('isSolved', () => {
  it('uznaje pełną i poprawną planszę', () => {
    expect(isSolved(parseBoard(SOLUTION))).toBe(true);
  });

  it('odrzuca planszę niepełną', () => {
    expect(isSolved(parseBoard(`.${SOLUTION.slice(1)}`))).toBe(false);
  });

  it.each([
    ['kolumnach', [0, 1]], // zamiana w rzędzie, w jednym bloku
    ['rzędach', [0, 9]], // zamiana w kolumnie, w jednym bloku
  ])('odrzuca powtórzenia w %s', (_name, [a, b]) => {
    const board = [...parseBoard(SOLUTION)];
    [board[a!], board[b!]] = [board[b!]!, board[a!]!];
    expect(isSolved(board)).toBe(false);
  });

  it('odrzuca powtórzenia tylko w blokach', () => {
    const latinSquare = Array.from({ length: 81 }, (_, cell) => {
      return ((rowOf(cell) + columnOf(cell)) % 9) + 1;
    });
    expect(isSolved(parseBoard(latinSquare.join('')))).toBe(false);
  });
});
