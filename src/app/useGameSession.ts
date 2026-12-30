import { useCallback, useEffect, useRef, useState } from 'react';
import { isCompleted, playGame, type GameAction, type GameRules, type GameState } from '#game';
import type { Day } from '#progress';

/** Otwarta gra i dzień, na który jest wyzwanie. Zwykła gra ma `null`. */
export interface OpenGame {
  game: GameState;
  challenge: Day | null;
}

interface GameSessionOptions {
  /** Wywoływane po każdej zmianie. Ukończona gra trafia do `onComplete`, a nie tutaj. */
  save: (open: OpenGame) => void;
  onComplete: (open: OpenGame) => void;
  /** Wywoływane po każdej akcji, która zmieniła grę. */
  onMove: (before: GameState, after: GameState) => void;
  rules: GameRules;
  clock: () => number;
  /** Czy ekran gry jest otwarty. Poza nim czas stoi. */
  isOpen: boolean;
  /** Czy odświeżać czas co sekundę, bo jest widoczny. */
  showsTime: boolean;
}

export interface GameSession {
  open: OpenGame | null;
  start: (open: OpenGame) => void;
  /** Porzuca otwartą grę. Od tej chwili nie zostanie już zapisana. */
  discard: () => void;
  act: (action: GameAction) => void;
}

/** Trzyma otwartą grę, mierzy jej czas i zapisuje ją po każdym ruchu. */
export function useGameSession(options: GameSessionOptions): GameSession {
  const [open, setOpen] = useState<OpenGame | null>(null);
  // Kilka akcji może przyjść przed kolejnym renderem, więc liczy się stan z refa.
  const current = useRef(open);
  /** Od kiedy czas nie jest jeszcze doliczony. `null`, gdy zegar gry stoi. */
  const countedTo = useRef<number | null>(null);
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  const start = useCallback((next: OpenGame) => {
    current.current = next;
    setOpen(next);
    latest.current.save(next);
  }, []);

  const discard = useCallback(() => {
    current.current = null;
    setOpen(null);
  }, []);

  const act = useCallback((action?: GameAction) => {
    const { clock, rules, save, onComplete, onMove } = latest.current;
    if (current.current === null) return;
    const { game: before, challenge } = current.current;
    let next = before;
    if (countedTo.current !== null) {
      const now = clock();
      next = playGame(next, { type: 'tick', ms: now - countedTo.current }, rules);
      countedTo.current = now;
    }
    if (action !== undefined) next = playGame(next, action, rules);
    if (next === before) return;
    const changed = { game: next, challenge };
    current.current = changed;
    setOpen(changed);
    if (action !== undefined) onMove(before, next);
    if (!isCompleted(next)) save(changed);
    else if (!isCompleted(before)) onComplete(changed);
  }, []);

  const { isOpen, showsTime } = options;

  useEffect(() => {
    if (!isOpen) return;
    const resume = (): void => {
      countedTo.current ??= latest.current.clock();
    };
    const pause = (): void => {
      act();
      countedTo.current = null;
    };
    const follow = (): void => (document.visibilityState === 'visible' ? resume() : pause());
    follow();
    document.addEventListener('visibilitychange', follow);
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', follow);
    return () => {
      pause();
      document.removeEventListener('visibilitychange', follow);
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('pageshow', follow);
    };
  }, [isOpen, act]);

  useEffect(() => {
    if (!isOpen || !showsTime) return;
    const timer = setInterval(() => act(), 1000);
    return () => clearInterval(timer);
  }, [isOpen, showsTime, act]);

  return { open, start, discard, act };
}
