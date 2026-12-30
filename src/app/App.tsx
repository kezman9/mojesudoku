import { useEffect, useState } from 'react';
import type { Level } from '#engine';
import { createGame, isCompleted, rulesOf, type GameState } from '#game';
import { currentStreak, recordCompletion } from '#progress';
import { GameScreen, HomeScreen, LevelScreen, SummaryScreen } from '#ui';
import type { Services } from './services.ts';
import { useGameSession } from './useGameSession.ts';

type Screen = 'home' | 'levels' | 'game' | 'summary';

export function App({ services }: { services: Services }) {
  const { storage, stock, updates, today, clock } = services;
  const [screen, setScreen] = useState<Screen>('home');
  const [settings] = useState(() => storage.settings.load());
  const [progress, setProgress] = useState(() => storage.progress.load());

  const complete = (game: GameState): void => {
    const { level, elapsedMs } = game;
    const updated = recordCompletion(progress, { level, elapsedMs, day: today() });
    // Najpierw znika gra, żeby zamknięcie aplikacji w tej chwili nie zaliczyło jej dwa razy.
    storage.game.save(null);
    storage.progress.save(updated);
    setProgress(updated);
    setScreen('summary');
  };

  const { game, start, act } = useGameSession({
    load: storage.game.load,
    save: storage.game.save,
    onComplete: complete,
    rules: rulesOf(settings),
    clock,
    isOpen: screen === 'game',
    showsTime: settings.results === 'always',
  });
  const unfinished = game !== null && !isCompleted(game) ? game : null;
  const streak = currentStreak(progress, today());

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.digitSize = settings.digitSize;
  }, [settings]);

  useEffect(() => {
    stock.refill();
    return () => stock.stop();
  }, [stock]);

  useEffect(() => {
    updates.allow(screen === 'home');
  }, [updates, screen]);

  const startNew = (level: Level): void => {
    start(createGame(stock.take(level)));
    stock.refill();
    setScreen('game');
  };

  switch (screen) {
    case 'home':
      return (
        <HomeScreen
          unfinished={unfinished?.level ?? null}
          streak={streak}
          onContinue={() => setScreen('game')}
          onNewGame={() => setScreen('levels')}
        />
      );
    case 'levels':
      return (
        <LevelScreen
          hasUnfinished={unfinished !== null}
          onChoose={startNew}
          onBack={() => setScreen('home')}
        />
      );
    case 'game':
      return (
        <GameScreen
          game={game!}
          settings={settings}
          onAction={act}
          onExit={() => setScreen('home')}
        />
      );
    case 'summary':
      return (
        <SummaryScreen
          game={game!}
          results={settings.results}
          streak={streak}
          onNewGame={() => setScreen('levels')}
          onHome={() => setScreen('home')}
        />
      );
  }
}
