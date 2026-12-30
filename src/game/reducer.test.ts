import { describe, expect, it } from 'vitest';
import {
  EMPTY_CELLS,
  HINT,
  newGame,
  note,
  place,
  play,
  RULES,
  SOLUTION,
  solve,
  UNDO,
} from './game.test-data.ts';
import type { GameAction } from './reducer.ts';
import { isCompleted, isLimitReached, notesOf, scoreOf } from './selectors.ts';

// Pierwszy rząd: 5 3 . . 7 . . . . , a w rozwiązaniu 5 3 4 6 7 8 9 1 2.

describe('wpisywanie', () => {
  it('wpisuje cyfrę i pozwala ją zmienić lub wymazać', () => {
    const game = play(newGame(), [solve(2)]);
    expect(game.cells[2]).toBe(4);
    expect(play(game, [place(2, 1)]).cells[2]).toBe(1);
    expect(play(game, [{ type: 'erase', cell: 2 }]).cells[2]).toBe(0);
  });

  it.each<[string, GameAction]>([
    ['wpisanie w pole startowe', place(0, 1)],
    ['wymazanie pola startowego', { type: 'erase', cell: 0 }],
    ['notatka w polu startowym', note(0, 1)],
    ['wymazanie pustego pola', { type: 'erase', cell: 2 }],
    ['cofnięcie bez ruchów', UNDO],
    ['zamknięcie wskazówki, której nie ma', { type: 'dismissHint' }],
  ])('nic nie zmienia: %s', (_name, action) => {
    const game = newGame();
    expect(play(game, [action])).toBe(game);
  });

  it('ponowne wpisanie tej samej cyfry nie jest nowym ruchem', () => {
    const game = play(newGame(), [place(2, 1)]);
    expect(play(game, [place(2, 1)])).toBe(game);
  });
});

describe('notatki', () => {
  it('włącza i wyłącza cyfry w pustym polu', () => {
    const game = play(newGame(), [note(2, 4), note(2, 1), note(2, 2), note(2, 1)]);
    expect(notesOf(game, 2)).toEqual([2, 4]);
    expect(notesOf(play(game, [{ type: 'erase', cell: 2 }]), 2)).toEqual([]);
  });

  it('nie zmienia notatek w wypełnionym polu', () => {
    const game = play(newGame(), [solve(2)]);
    expect(play(game, [note(2, 1)])).toBe(game);
  });

  // Pole 3 leży w tym samym rzędzie co 2, 11 w tym samym bloku, a 30 nie widzi pola 2.
  const notes = [note(3, 4), note(3, 6), note(11, 4), note(30, 4)];

  it('poprawna cyfra znika z notatek w rzędzie, kolumnie i bloku', () => {
    const game = play(newGame(), [...notes, solve(2)]);
    expect([3, 11, 30].map((cell) => notesOf(game, cell))).toEqual([[6], [], [4]]);
  });

  it('błędna cyfra nie usuwa notatek', () => {
    const game = play(newGame(), [note(3, 1), place(2, 1)]);
    expect(notesOf(game, 3)).toEqual([1]);
  });

  it('usuwanie notatek można wyłączyć', () => {
    const game = play(newGame(), [...notes, solve(2)], { ...RULES, autoRemoveNotes: false });
    expect(notesOf(game, 3)).toEqual([4, 6]);
  });
});

describe('cofanie', () => {
  it('przywraca cyfrę i wszystkie usunięte przy niej notatki', () => {
    const before = play(newGame(), [note(2, 1), note(2, 4), note(3, 4), note(11, 4)]);
    const after = play(before, [solve(2), UNDO]);
    expect(after).toEqual(before);
  });

  it('cofa ruchy bez limitu, aż do początku', () => {
    const moves = EMPTY_CELLS.slice(1).flatMap((cell) => [note(cell, 1), solve(cell)]);
    const undone = play(newGame(), [...moves, ...moves.map(() => UNDO)]);
    expect(undone).toEqual(newGame());
  });

  it('przywraca nadpisaną i wymazaną cyfrę', () => {
    const game = play(newGame(), [solve(2), place(2, 1), UNDO]);
    expect(game.cells[2]).toBe(4);
    expect(play(game, [{ type: 'erase', cell: 2 }, UNDO]).cells[2]).toBe(4);
  });

  it('nie wymazuje popełnionych błędów', () => {
    expect(play(newGame(), [place(2, 1), UNDO]).mistakes).toBe(1);
  });
});

describe('limit błędów', () => {
  const rules = { ...RULES, mistakeLimit: 3 };
  const mistakes = [place(2, 1), place(2, 2), place(3, 2)];

  it('domyślnie nie zatrzymuje gry', () => {
    const game = play(newGame(), mistakes);
    expect(game.mistakes).toBe(3);
    expect(isLimitReached(game, RULES)).toBe(false);
  });

  it('trzeci błąd zatrzymuje grę i czas', () => {
    expect(isLimitReached(play(newGame(), mistakes.slice(1), rules), rules)).toBe(false);
    const game = play(newGame(), mistakes, rules);
    expect(isLimitReached(game, rules)).toBe(true);
    expect(play(game, [solve(5), UNDO, HINT, { type: 'tick', ms: 1000 }], rules)).toBe(game);
  });

  it('pozwala grać dalej bez limitu', () => {
    const game = play(newGame(), [...mistakes, { type: 'waiveLimit' }, place(5, 1)], rules);
    expect(game.mistakes).toBe(4);
    expect(isLimitReached(game, rules)).toBe(false);
  });

  it('pozwala zacząć tę samą planszę od nowa', () => {
    const tick: GameAction = { type: 'tick', ms: 5000 };
    expect(play(newGame(), [tick, ...mistakes, { type: 'restart' }], rules)).toEqual(newGame());
  });
});

describe('czas i koniec gry', () => {
  it('sumuje czas', () => {
    const game = play(newGame(), [
      { type: 'tick', ms: 400 },
      { type: 'tick', ms: 600 },
    ]);
    expect(game.elapsedMs).toBe(1000);
  });

  it('po ukończeniu plansza i czas już się nie zmieniają', () => {
    const almost = play(newGame(), EMPTY_CELLS.slice(1).map(solve));
    expect(isCompleted(almost)).toBe(false);
    const done = play(almost, [solve(EMPTY_CELLS[0]!)]);
    expect(isCompleted(done)).toBe(true);
    expect(play(done, [UNDO, HINT, { type: 'erase', cell: 2 }, { type: 'tick', ms: 1 }])).toBe(done);
  });
});

describe('wskazówka', () => {
  it('najpierw wyjaśnia, a za drugim razem wpisuje cyfrę bez punktów', () => {
    const shown = play(newGame(), [HINT]);
    expect(shown.cells).toEqual(newGame().cells);
    if (shown.hint?.kind !== 'steps') throw new Error('Brak wskazówki');
    const { cell, digit } = shown.hint.placement;
    expect(digit).toBe(SOLUTION[cell]);

    const applied = play(shown, [HINT]);
    expect(applied.cells[cell]).toBe(digit);
    expect(applied.hint).toBeNull();
    expect(scoreOf(applied)).toBe(0);
  });

  it('najpierw pokazuje błąd i pozwala go usunąć', () => {
    const shown = play(newGame(), [place(2, 1), HINT]);
    expect(shown.hint).toEqual({ kind: 'mistake', cell: 2 });
    const fixed = play(shown, [HINT]);
    expect(fixed.cells[2]).toBe(0);
    expect(play(fixed, [HINT]).hint?.kind).toBe('steps');
  });

  it('znika po ruchu gracza i po zamknięciu, ale nie z upływem czasu', () => {
    const shown = play(newGame(), [HINT]);
    expect(play(shown, [{ type: 'tick', ms: 1000 }]).hint).toEqual(shown.hint);
    expect(play(shown, [note(2, 1)]).hint).toBeNull();
    expect(play(shown, [{ type: 'dismissHint' }])).toEqual(newGame());
  });

  it('same wskazówki prowadzą do końca gry', () => {
    const game = play(newGame(), EMPTY_CELLS.flatMap(() => [HINT, HINT]));
    expect(isCompleted(game)).toBe(true);
    expect(game.mistakes).toBe(0);
  });

  it('wpisaną cyfrę można cofnąć', () => {
    expect(play(newGame(), [note(2, 4), HINT, HINT, UNDO]).notes[2]).not.toBe(0);
  });
});
