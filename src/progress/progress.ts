import type { Level } from '#engine';
import { nextDay, type Day } from './days.ts';

export interface LevelStats {
  completed: number;
  bestMs: number;
  totalMs: number;
}

export interface Streak {
  /** Ostatni zaliczony dzień. */
  lastDay: Day;
  length: number;
}

export interface Progress {
  /** Poziom bez ukończonej gry nie ma wpisu. */
  levels: Partial<Record<Level, LevelStats>>;
  streak: Streak | null;
}

export const EMPTY_PROGRESS: Progress = { levels: {}, streak: null };

export interface Completion {
  level: Level;
  elapsedMs: number;
  /** Dzień ukończenia, a nie dzień, na który było wyzwanie. */
  day: Day;
}

export function recordCompletion(progress: Progress, completion: Completion): Progress {
  const { level, elapsedMs, day } = completion;
  const old = progress.levels[level];
  return {
    levels: {
      ...progress.levels,
      [level]: {
        completed: (old?.completed ?? 0) + 1,
        bestMs: Math.min(old?.bestMs ?? elapsedMs, elapsedMs),
        totalMs: (old?.totalMs ?? 0) + elapsedMs,
      },
    },
    streak: extendStreak(progress.streak, day),
  };
}

function extendStreak(streak: Streak | null, day: Day): Streak {
  if (streak === null) return { lastDay: day, length: 1 };
  // Dzień wcześniejszy niż ostatni zdarza się po podróży na zachód lub przestawieniu zegara.
  if (day <= streak.lastDay) return streak;
  return { lastDay: day, length: day === nextDay(streak.lastDay) ? streak.length + 1 : 1 };
}

/** Długość trwającej serii. Seria z wczoraj trwa, bo dzisiaj można ją jeszcze przedłużyć. */
export function currentStreak({ streak }: Progress, today: Day): number {
  return streak !== null && today <= nextDay(streak.lastDay) ? streak.length : 0;
}

export const averageMs = ({ completed, totalMs }: LevelStats): number => totalMs / completed;
