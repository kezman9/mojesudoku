import { describe, expect, it } from 'vitest';
import { effectOf, finishedCells } from './effects.ts';
import { EMPTY_CELLS, newGame, note, place, play, solve, UNDO } from './game.test-data.ts';

const FIRST_ROW = [2, 3, 5, 6, 7, 8];

describe('skutek ruchu', () => {
  const start = newGame();
  const almostRow = play(start, FIRST_ROW.slice(1).map(solve));
  const almostAll = play(start, EMPTY_CELLS.slice(1).map(solve));

  it('rozróżnia cyfrę, błąd, ukończony obszar i całą planszę', () => {
    expect(effectOf(start, play(start, [solve(2)]))).toBe('digit');
    expect(effectOf(start, play(start, [place(2, 1)]))).toBe('mistake');
    expect(effectOf(almostRow, play(almostRow, [solve(2)]))).toBe('unit');
    expect(effectOf(almostAll, play(almostAll, [solve(EMPTY_CELLS[0]!)]))).toBe('completed');
  });

  it('pomija notatki, wymazywanie, cofanie i grę od nowa', () => {
    const wrong = play(start, [place(2, 1)]);
    const erased = play(wrong, [{ type: 'erase', cell: 2 }]);
    expect(effectOf(start, play(start, [note(2, 1)]))).toBeNull();
    expect(effectOf(wrong, erased)).toBeNull();
    expect(effectOf(erased, play(erased, [UNDO]))).toBeNull();
    expect(effectOf(wrong, play(wrong, [{ type: 'restart' }]))).toBeNull();
  });
});

it('podaje pola tylko właśnie ukończonych obszarów', () => {
  const almost = play(newGame(), FIRST_ROW.slice(1).map(solve));
  const done = play(almost, [solve(2)]);
  expect([...finishedCells(almost, done)].sort((a, b) => a - b)).toEqual([
    0, 1, 2, 3, 4, 5, 6, 7, 8,
  ]);
  expect(finishedCells(done, play(done, [solve(11)])).has(0)).toBe(false);
  expect(finishedCells(done, play(done, [UNDO])).size).toBe(0);
});
