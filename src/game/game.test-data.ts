import { parseBoard, type CellIndex, type Digit, type Level } from '#engine';
import { playGame, type GameAction, type GameRules } from './reducer.ts';
import { createGame, type GameState } from './state.ts';

export const SOLUTION = parseBoard(
  '534678912672195348198342567859761423426853791713924856961537284287419635345286179',
);
const PUZZLE = parseBoard(
  '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79',
);
export const RULES: GameRules = { autoRemoveNotes: true, mistakeLimit: null };

export const newGame = (level: Level = 'easy'): GameState =>
  createGame({ level, puzzle: PUZZLE, solution: SOLUTION });

/** Wykonuje kolejne ruchy. */
export const play = (state: GameState, actions: GameAction[], rules = RULES): GameState =>
  actions.reduce((current, action) => playGame(current, action, rules), state);

export const place = (cell: CellIndex, digit: Digit): GameAction => ({
  type: 'placeDigit',
  cell,
  digit,
});
export const note = (cell: CellIndex, digit: Digit): GameAction => ({
  type: 'toggleNote',
  cell,
  digit,
});
/** Wpisuje w pole cyfrę z rozwiązania. */
export const solve = (cell: CellIndex): GameAction => place(cell, SOLUTION[cell] as Digit);
export const UNDO: GameAction = { type: 'undo' };
export const HINT: GameAction = { type: 'hint' };

/** Wszystkie pola do wypełnienia. */
export const EMPTY_CELLS: readonly CellIndex[] = PUZZLE.flatMap((value, cell) =>
  value === 0 ? [cell] : [],
);
