/** Stan rozgrywki. Opis: docs/FUNKCJE.md */
export { effectOf, finishedCells } from './effects.ts';
export type { MoveEffect } from './effects.ts';
export { playGame } from './reducer.ts';
export type { GameAction, GameRules } from './reducer.ts';
export {
  duplicates,
  hasNote,
  isCompleted,
  isGiven,
  isLimitReached,
  isPeer,
  isWrong,
  notesOf,
  scoreOf,
  usedUpDigits,
} from './selectors.ts';
export { DEFAULT_SETTINGS, MISTAKE_LIMIT, rulesOf } from './settings.ts';
export type { Settings } from './settings.ts';
export { createGame } from './state.ts';
export type { CellBefore, GameState, Hint } from './state.ts';
