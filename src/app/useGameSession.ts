import { useCallback, useEffect, useRef, useState } from 'react';
import { isCompleted, playGame, type GameAction, type GameRules, type GameState } from '#game';

interface GameSessionOptions {
  load: () => GameState | null;
  /** Wywoływane po każdej zmianie. Ukończona gra trafia do `onComplete`, a nie tutaj. */
  save: (game: GameState) => void;
  onComplete: (game: GameState) => void;
  rules: GameRules;
  clock: () => number;
  /** Czy ekran gry jest otwarty. Poza nim czas stoi. */
  isOpen: boolean;
  /** Czy odświeżać czas co sekundę, bo jest widoczny. */
  showsTime: boolean;
}

export interface GameSession {
  game: GameState | null;
  start: (game: GameState) => void;
  act: (action: GameAction) => void;
}

/** Trzyma bieżącą grę, mierzy jej czas i zapisuje ją po każdym ruchu. */
export function useGameSession(options: GameSessionOptions): GameSession {
  const [game, setGame] = useState(options.load);
  // Kilka akcji może przyjść przed kolejnym renderem, więc liczy się stan z refa.
  const current = useRef(game);
  /** Od kiedy czas nie jest jeszcze doliczony. `null`, gdy zegar gry stoi. */
  const countedTo = useRef<number | null>(null);
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  const start = useCallback((next: GameState) => {
    current.current = next;
    setGame(next);
    latest.current.save(next);
  }, []);

  const act = useCallback((action?: GameAction) => {
    const { clock, rules, save, onComplete } = latest.current;
    const before = current.current;
    if (before === null) return;
    let next = before;
    if (countedTo.current !== null) {
      const now = clock();
      next = playGame(next, { type: 'tick', ms: now - countedTo.current }, rules);
      countedTo.current = now;
    }
    if (action !== undefined) next = playGame(next, action, rules);
    if (next === before) return;
    current.current = next;
    setGame(next);
    if (!isCompleted(next)) save(next);
    else if (!isCompleted(before)) onComplete(next);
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

  return { game, start, act };
}
