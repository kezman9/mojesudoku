import { describe, expect, it } from 'vitest';
import { formatBoard, isSolved, parseBoard } from './board.ts';
import { findSolutions } from './bruteforce.ts';
import { PUZZLE, SOLUTION } from './samples.test-data.ts';

const EMPTY = '.'.repeat(81);

/** Zwraca tekst planszy z podmienionymi polami. */
function withCells(text: string, changes: Record<number, string>): string {
  return Array.from(text, (symbol, cell) => changes[cell] ?? symbol).join('');
}

const solve = (text: string, limit?: number): string[] =>
  findSolutions(parseBoard(text), limit).map(formatBoard);

describe('jedno rozwiązanie', () => {
  it('znajduje je w zwykłej planszy', () => {
    expect(solve(PUZZLE)).toEqual([SOLUTION]);
  });

  it('znajduje je w planszy z 17 cyframi', () => {
    const solutions = findSolutions(
      parseBoard(
        '.......1.4.........2...........5.4.7..8...3....1.9....3..4..2...5.1........8.6...',
      ),
    );
    expect(solutions.map(isSolved)).toEqual([true]);
  });

  it('zwraca planszę już rozwiązaną', () => {
    expect(solve(SOLUTION)).toEqual([SOLUTION]);
  });
});

describe('brak rozwiązań', () => {
  it.each([
    ['rzędzie', { 0: '5', 8: '5' }],
    ['kolumnie', { 0: '5', 72: '5' }],
    ['bloku', { 0: '5', 10: '5' }],
  ])('wykrywa powtórzoną cyfrę w %s', (_name, changes) => {
    expect(solve(withCells(EMPTY, changes))).toEqual([]);
  });

  it('wykrywa powtórzoną cyfrę w pełnej planszy', () => {
    expect(solve(withCells(SOLUTION, { 0: '3' }))).toEqual([]);
  });

  it('wykrywa pole bez kandydatów', () => {
    expect(solve(`12345678.${withCells(EMPTY.slice(9), { 44: '9' })}`)).toEqual([]);
  });

  it('wykrywa błędną cyfrę, która z niczym jawnie nie koliduje', () => {
    expect(solve(withCells(PUZZLE, { 2: '1' }))).toEqual([]);
  });
});

describe('wiele rozwiązań', () => {
  // Jedynki i trójki w rogach prostokąta można zamienić miejscami.
  const twoSolutions = withCells(SOLUTION, { 32: '.', 35: '.', 41: '.', 44: '.' });

  it('znajduje dokładnie dwa', () => {
    const swapped = withCells(SOLUTION, { 32: '3', 35: '1', 41: '1', 44: '3' });
    expect(solve(twoSolutions, 10).sort()).toEqual([SOLUTION, swapped].sort());
  });

  it('domyślnie przerywa po drugim, także na pustej planszy', () => {
    const solutions = findSolutions(parseBoard(EMPTY));
    expect(solutions.map(isSolved)).toEqual([true, true]);
    expect(solutions[0]).not.toEqual(solutions[1]);
  });

  it('przestrzega podanego limitu', () => {
    expect(solve(twoSolutions, 1)).toHaveLength(1);
    expect(solve(EMPTY, 5)).toHaveLength(5);
  });
});

it('nie zmienia podanej planszy', () => {
  const board = parseBoard(PUZZLE);
  findSolutions(board);
  expect(formatBoard(board)).toBe(PUZZLE);
});
