/** Statystyki, seria dni i kalendarz wyzwań. Opis: docs/FUNKCJE.md */
export { dayOf, nextDay } from './days.ts';
export type { Day } from './days.ts';
export { averageMs, currentStreak, EMPTY_PROGRESS, recordCompletion } from './progress.ts';
export type { Completion, LevelStats, Progress, Streak } from './progress.ts';
