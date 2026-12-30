import { describe, expect, it } from 'vitest';
import {
  EMPTY_CELLS,
  HINT,
  newGame,
  place,
  play,
  SOLUTION,
  solve,
  UNDO,
} from './game.test-data.ts';
import { duplicates, isWrong, scoreOf, usedUpDigits } from './selectors.ts';

describe('punkty', () => {
  const firstRow = [2, 3, 5, 6, 7, 8];

  it('daje bazę za pole, zależnie od poziomu', () => {
    expect(scoreOf(newGame())).toBe(0);
    expect(scoreOf(play(newGame('easy'), [solve(2)]))).toBe(10);
    expect(scoreOf(play(newGame('extreme'), [solve(2)]))).toBe(50);
  });

  it('dolicza dwukrotność bazy za ukończony rząd', () => {
    expect(scoreOf(play(newGame(), firstRow.map(solve)))).toBe(6 * 10 + 20);
  });

  it('za całą planszę liczy wszystkie pola i 27 obszarów', () => {
    const done = play(newGame(), EMPTY_CELLS.map(solve));
    expect(done.cells).toEqual(SOLUTION);
    expect(scoreOf(done)).toBe((EMPTY_CELLS.length + 2 * 27) * 10);
  });

  it('nie daje punktów za pole po błędzie, także poprawione', () => {
    expect(scoreOf(play(newGame(), [place(2, 1)]))).toBe(0);
    expect(scoreOf(play(newGame(), [place(2, 1), solve(2)]))).toBe(0);
    expect(scoreOf(play(newGame(), [place(2, 1), UNDO, solve(2)]))).toBe(0);
  });

  it('nie rośnie od cofania i ponawiania ruchów', () => {
    const once = play(newGame(), firstRow.map(solve));
    const again = play(
      once,
      Array.from({ length: 5 }, () => [UNDO, solve(8), { type: 'erase' as const, cell: 8 }, solve(8)]).flat(),
    );
    expect(scoreOf(again)).toBe(scoreOf(once));
  });

  it('cofnięcie wskazówki nie pozwala zarobić na podanej cyfrze', () => {
    const hinted = play(newGame(), [HINT, HINT]);
    const cell = hinted.unscored[0]!;
    expect(scoreOf(play(hinted, [UNDO, solve(cell)]))).toBe(0);
  });
});

it('oznacza cyfry niezgodne z rozwiązaniem i powtórzenia', () => {
  // Piątka powtarza się z polem 0 w rzędzie i bloku, a jedynka nie koliduje z niczym.
  const duplicate = play(newGame(), [place(2, 5)]);
  expect([...duplicates(duplicate)].sort()).toEqual([0, 2]);
  const hidden = play(newGame(), [place(2, 1)]);
  expect(duplicates(hidden).size).toBe(0);
  expect(isWrong(hidden, 2)).toBe(true);
  expect(isWrong(hidden, 3)).toBe(false);
  expect(isWrong(hidden, 0)).toBe(false);
});

it('wykorzystana cyfra to dziewięć poprawnych wpisów', () => {
  const fives = EMPTY_CELLS.filter((cell) => SOLUTION[cell] === 5);
  const almost = play(newGame(), [...fives.slice(1).map(solve), place(2, 5)]);
  expect(usedUpDigits(almost)).toEqual([]);
  expect(usedUpDigits(play(almost, [solve(fives[0]!)]))).toEqual([5]);
});
