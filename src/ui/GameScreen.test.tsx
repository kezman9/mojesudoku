import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Board } from '#engine';
import {
  createGame,
  DEFAULT_SETTINGS,
  playGame,
  rulesOf,
  type GameState,
  type Settings,
} from '#game';
import { GameScreen } from './GameScreen.tsx';

afterEach(cleanup);

const board = (text: string): Board => Array.from(text, Number) as unknown as Board;
const SOLUTION = board(
  '534678912672195348198342567859761423426853791713924856961537284287419635345286179',
);
const GAME = createGame({
  level: 'easy',
  puzzle: board(
    '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
  ),
  solution: SOLUTION,
});

let game: GameState;

function Harness({ settings, initial }: { settings: Settings; initial: GameState }) {
  const [state, setState] = useState(initial);
  game = state;
  return (
    <GameScreen
      game={state}
      settings={settings}
      onAction={(action) => setState((old) => playGame(old, action, rulesOf(settings)))}
      onExit={() => {}}
      onEnd={() => {}}
    />
  );
}

const open = (settings: Partial<Settings> = {}, initial = GAME) =>
  render(<Harness settings={{ ...DEFAULT_SETTINGS, ...settings }} initial={initial} />);

/** Pole o numerze 0–80. */
const cell = (index: number): HTMLElement =>
  within(screen.getByRole('group', { name: 'Plansza' })).getAllByRole('button')[index]!;
const press = (name: string | RegExp): boolean =>
  fireEvent.click(screen.getByRole('button', { name }));
const key = (name: string, options = {}): boolean =>
  fireEvent.keyDown(document.body, { key: name, ...options });

describe('dotyk', () => {
  it('wpisuje cyfrę w wybrane pole, wymazuje i cofa', () => {
    open();
    fireEvent.click(cell(2));
    press('4');
    expect(cell(2).textContent).toBe('4');
    press('Wymaż');
    expect(game.cells[2]).toBe(0);
    press('Cofnij');
    expect(game.cells[2]).toBe(4);
  });

  it('oznacza błąd kolorem i opisem', () => {
    open();
    fireEvent.click(cell(2));
    press('1');
    expect(cell(2).className).toContain('wrong');
    expect(cell(2).getAttribute('aria-label')).toBe('Rząd 1, kolumna 3, 1, błędna');
  });

  it('pisze notatki i powtarza je nad klawiaturą', () => {
    open();
    fireEvent.click(cell(2));
    press('Notatki');
    expect(screen.getByRole('button', { name: 'Notatki' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Piszesz notatki')).toBeDefined();
    press('4');
    press('1');
    expect(screen.getByText('1 4')).toBeDefined();
    expect(game.cells[2]).toBe(0);
  });

  it('podświetla obszar i takie same cyfry', () => {
    open();
    fireEvent.click(cell(0)); // piątka
    expect(cell(8).className).toContain('area');
    expect(cell(14).className).toContain('same');
    expect(cell(40).className).not.toMatch(/area|same/);
  });

  it('bez podświetlania wyróżnia tylko wybrane pole', () => {
    open({ highlight: false });
    fireEvent.click(cell(0));
    expect(cell(8).className).not.toContain('area');
    expect(cell(14).className).not.toContain('same');
  });

  it('wyróżnia właśnie ukończony rząd', () => {
    open();
    for (const index of [2, 3, 5, 6, 7, 8]) {
      expect(cell(0).className).not.toContain('finished');
      fireEvent.click(cell(index));
      press(String(SOLUTION[index]));
    }
    expect(cell(0).className).toContain('finished');
    press('Cofnij');
    expect(cell(0).className).not.toContain('finished');
  });

  it('oznacza powtórzone cyfry', () => {
    open();
    fireEvent.click(cell(2));
    press('5');
    expect(cell(0).className).toContain('repeated');
    expect(cell(2).className).toContain('repeated');
  });

  it('chowa cyfrę wpisaną 9 razy, chyba że to wyłączono', () => {
    const fives = SOLUTION.flatMap((digit, index) => (digit === 5 ? [index] : []));
    const full = fives.reduce(
      (state, index) =>
        playGame(state, { type: 'placeDigit', cell: index, digit: 5 }, rulesOf(DEFAULT_SETTINGS)),
      GAME,
    );
    open({}, full);
    expect(screen.queryByRole('button', { name: '5' })).toBeNull();
    cleanup();
    open({ hideUsedDigits: false }, full);
    expect(screen.getByRole('button', { name: '5' })).toBeDefined();
  });
});

describe('najpierw cyfra, potem pole', () => {
  it('wpisuje wybraną cyfrę w kolejne puste pola, a pełnych nie zmienia', () => {
    open({ digitFirst: true });
    press('4');
    fireEvent.click(cell(2));
    expect(game.cells[2]).toBe(4);
    press('6');
    fireEvent.click(cell(3));
    fireEvent.click(cell(2));
    expect(game.cells.slice(2, 4)).toEqual([4, 6]);
    expect(game.mistakes).toBe(0);
  });

  it('ponowne dotknięcie cyfry ją odznacza', () => {
    open({ digitFirst: true });
    press('4');
    press('4');
    fireEvent.click(cell(2));
    expect(game.cells[2]).toBe(0);
  });
});

describe('klawiatura', () => {
  it('przesuwa wybór, wpisuje, wymazuje i cofa', () => {
    open();
    fireEvent.click(cell(0));
    key('ArrowRight');
    key('ArrowRight');
    key('4');
    expect(game.cells[2]).toBe(4);
    key('Delete');
    expect(game.cells[2]).toBe(0);
    key('z', { ctrlKey: true });
    expect(game.cells[2]).toBe(4);
    key('ArrowUp');
    expect(cell(74).getAttribute('aria-pressed')).toBe('true');
  });

  it('włącza notatki i wskazówkę', () => {
    open();
    fireEvent.click(cell(2));
    key('n');
    key('4');
    expect(screen.getByText('4', { selector: 'strong' })).toBeDefined();
    key('h');
    expect(screen.getByRole('region', { name: 'Wskazówka' })).toBeDefined();
    key('Escape');
    expect(screen.queryByRole('region', { name: 'Wskazówka' })).toBeNull();
  });
});

describe('wskazówka', () => {
  const target = (): HTMLElement =>
    cell(game.hint?.kind === 'steps' ? game.hint.placement.cell : -1);
  const panel = (): string => screen.getByRole('region', { name: 'Wskazówka' }).textContent!;

  it('domyślnie pokazuje najpierw miejsce, potem cyfrę, a na końcu ją wpisuje', () => {
    open();
    press('Wskazówka');
    expect(target().className).toContain('target');
    expect(panel()).not.toMatch(/\d/);
    press('Wskazówka');
    expect(panel()).toMatch(/\d/);
    expect(game.history).toHaveLength(0);
    press('Wskazówka');
    expect(game.history).toHaveLength(1);
    expect(screen.queryByRole('region', { name: 'Wskazówka' })).toBeNull();
  });

  it('po wskazaniu miejsca pozwala od razu samemu wpisać cyfrę', () => {
    open();
    press('Wskazówka');
    const index = game.hint?.kind === 'steps' ? game.hint.placement.cell : -1;
    press('Zamknij');
    press(String(SOLUTION[index]));
    expect(game.cells[index]).toBe(SOLUTION[index]);
    expect(game.unscored).toEqual([]);
  });

  it('w trybie od razu z cyfrą wyjaśnia, potem wpisuje', () => {
    open({ hints: 'direct' });
    press('Wskazówka');
    const hinted = target();
    expect(hinted.className).toContain('target');
    expect(hinted.textContent).toBe('');
    press(/^Wpisz/);
    expect(hinted.textContent).not.toBe('');
    expect(screen.queryByRole('region', { name: 'Wskazówka' })).toBeNull();
  });

  it('drugie dotknięcie przycisku też wpisuje', () => {
    open({ hints: 'direct' });
    press('Wskazówka');
    press('Wskazówka');
    expect(game.history).toHaveLength(1);
  });

  it('dłuższe rozumowanie pokazuje krok po kroku', () => {
    const steps = createGame({
      level: 'expert',
      puzzle: board(
        '002805060000210049009004000090000000008350000700069000080000500000020060301008000'
          .slice(0, 81)
          .padEnd(81, '0'),
      ),
      solution: SOLUTION,
    });
    const hint = {
      kind: 'steps' as const,
      placement: { cell: 2, digit: 4 as const },
      steps: [
        {
          technique: 'lockedCandidates' as const,
          cells: [10, 11],
          digits: [4 as const],
          units: [
            { kind: 'row' as const, index: 1 },
            { kind: 'box' as const, index: 0 },
          ],
          placements: [],
          eliminations: [{ cell: 1, digit: 4 as const }],
        },
        {
          technique: 'hiddenSingle' as const,
          cells: [2],
          digits: [4 as const],
          units: [{ kind: 'row' as const, index: 0 }],
          placements: [{ cell: 2, digit: 4 as const }],
          eliminations: [],
        },
      ],
    };
    open({}, { ...steps, hint });
    expect(panel()).toContain('kilku kroków');
    expect(cell(2).className).toContain('target');
    press('Wyjaśnij');
    expect(screen.getByText('1 z 2.')).toBeDefined();
    expect(cell(1).className).toContain('excluded');
    expect(cell(2).className).not.toContain('target');
    press('Dalej');
    expect(screen.getByText('2 z 2.')).toBeDefined();
    expect(cell(2).className).toContain('target');
    expect(screen.getByRole('button', { name: 'Wpisz 4' })).toBeDefined();
  });

  it('przy błędzie proponuje jego usunięcie', () => {
    open();
    fireEvent.click(cell(2));
    press('1');
    fireEvent.click(cell(40));
    press('Wskazówka');
    expect(cell(2).getAttribute('aria-pressed')).toBe('true');
    press('Usuń');
    expect(game.cells[2]).toBe(0);
  });
});

describe('ustawienia', () => {
  it('czas i punkty są domyślnie ukryte, ale można je pokazać', () => {
    open();
    expect(screen.queryByText(/pkt/)).toBeNull();
    cleanup();
    open({ results: 'always' }, { ...GAME, elapsedMs: 65_000 });
    expect(screen.getByText('1:05')).toBeDefined();
    expect(screen.getByText('0 pkt')).toBeDefined();
  });

  it('po trzecim błędzie pozwala grać dalej albo zacząć od nowa', () => {
    open({ limitMistakes: true });
    fireEvent.click(cell(2));
    for (const digit of ['1', '2', '3']) press(digit);
    const dialog = screen.getByRole('alertdialog');
    key('4');
    expect(game.cells[2]).toBe(3);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Graj dalej bez limitu' }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    press('4');
    expect(game.cells[2]).toBe(4);
  });
});
