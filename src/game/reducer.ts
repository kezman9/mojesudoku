import { maskOf, PEERS, type CellIndex, type CellValue, type Digit, type DigitMask } from '#engine';
import { findHint, isCompleted, isGiven, isLimitReached } from './selectors.ts';
import type { CellBefore, GameState } from './state.ts';

/** Ustawienia, które wpływają na przebieg gry. */
export interface GameRules {
  autoRemoveNotes: boolean;
  /** `null` oznacza brak limitu. */
  mistakeLimit: number | null;
}

export type GameAction =
  | { type: 'placeDigit'; cell: CellIndex; digit: Digit }
  | { type: 'toggleNote'; cell: CellIndex; digit: Digit }
  | { type: 'erase'; cell: CellIndex }
  | { type: 'undo' }
  /** Za pierwszym razem pokazuje wskazówkę, za drugim ją wykonuje. */
  | { type: 'hint' }
  | { type: 'dismissHint' }
  /** Upłynął czas, w którym gra była widoczna i niewstrzymana. */
  | { type: 'tick'; ms: number }
  /** Ta sama plansza od początku. */
  | { type: 'restart' }
  | { type: 'waiveLimit' };

/** Zwraca nowy stan. Ruch, który nic nie zmienia, zwraca dokładnie ten sam obiekt. */
export function playGame(state: GameState, action: GameAction, rules: GameRules): GameState {
  if (isCompleted(state)) return action.type === 'restart' ? restart(state) : state;
  if (action.type === 'restart') return restart(state);
  if (action.type === 'waiveLimit') return { ...state, limitWaived: true };
  if (isLimitReached(state, rules)) return state;

  switch (action.type) {
    case 'placeDigit':
      return placeDigit(state, action.cell, action.digit, rules);
    case 'toggleNote':
      return toggleNote(state, action.cell, action.digit);
    case 'erase':
      return erase(state, action.cell);
    case 'undo':
      return undo(state);
    case 'hint':
      return state.hint === null ? showHint(state) : applyHint(state, rules);
    case 'dismissHint':
      return state.hint === null ? state : { ...state, hint: null };
    case 'tick':
      return { ...state, elapsedMs: state.elapsedMs + action.ms };
  }
}

const restart = (state: GameState): GameState => ({
  ...state,
  cells: state.givens,
  notes: state.givens.map(() => 0),
  unscored: [],
  mistakes: 0,
  limitWaived: false,
  elapsedMs: 0,
  history: [],
  hint: null,
});

function placeDigit(
  state: GameState,
  cell: CellIndex,
  digit: Digit,
  rules: GameRules,
): GameState {
  if (isGiven(state, cell) || state.cells[cell] === digit) return state;
  const changes: CellChange[] = [{ cell, value: digit, notes: 0 }];
  if (digit !== state.solution[cell]) {
    return {
      ...change(state, changes),
      mistakes: state.mistakes + 1,
      unscored: withCell(state.unscored, cell),
    };
  }
  if (rules.autoRemoveNotes) {
    for (const peer of PEERS[cell]!) {
      const notes = state.notes[peer]! & ~maskOf(digit);
      if (notes !== state.notes[peer]) changes.push({ cell: peer, notes });
    }
  }
  return change(state, changes);
}

function toggleNote(state: GameState, cell: CellIndex, digit: Digit): GameState {
  if (state.cells[cell] !== 0) return state;
  return change(state, [{ cell, notes: state.notes[cell]! ^ maskOf(digit) }]);
}

function erase(state: GameState, cell: CellIndex): GameState {
  if (isGiven(state, cell) || (state.cells[cell] === 0 && state.notes[cell] === 0)) return state;
  return change(state, [{ cell, value: 0, notes: 0 }]);
}

function undo(state: GameState): GameState {
  const last = state.history.at(-1);
  if (last === undefined) return state;
  return { ...change(state, last), history: state.history.slice(0, -1) };
}

function showHint(state: GameState): GameState {
  const hint = findHint(state);
  return hint === null ? state : { ...state, hint };
}

function applyHint(state: GameState, rules: GameRules): GameState {
  const { hint } = state;
  if (hint === null) return state;
  if (hint.kind === 'mistake') return erase(state, hint.cell);
  const { cell, digit } = hint.placement;
  return {
    ...placeDigit(state, cell, digit, rules),
    unscored: withCell(state.unscored, cell),
  };
}

interface CellChange {
  cell: CellIndex;
  value?: CellValue;
  notes: DigitMask;
}

/** Zmienia pola, zapamiętuje ich poprzednią zawartość i chowa nieaktualną już wskazówkę. */
function change(state: GameState, changes: readonly CellChange[]): GameState {
  const cells = [...state.cells];
  const notes = [...state.notes];
  const before: CellBefore[] = changes.map(({ cell }) => ({
    cell,
    value: cells[cell]!,
    notes: notes[cell]!,
  }));
  for (const { cell, value, notes: newNotes } of changes) {
    if (value !== undefined) cells[cell] = value;
    notes[cell] = newNotes;
  }
  return { ...state, cells, notes, history: [...state.history, before], hint: null };
}

const withCell = (cells: readonly CellIndex[], cell: CellIndex): readonly CellIndex[] =>
  cells.includes(cell) ? cells : [...cells, cell];
