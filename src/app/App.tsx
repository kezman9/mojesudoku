import { useEffect, useLayoutEffect, useReducer, useState } from 'react';
import type { Level } from '#engine';
import { createGame, effectOf, rulesOf, scoreOf, type Settings } from '#game';
import { currentStreak, recordCompletion, type Day } from '#progress';
import type { DailyRecords } from '#storage';
import {
  CalendarScreen,
  GameScreen,
  HomeScreen,
  LevelScreen,
  SettingsScreen,
  StatisticsScreen,
  SummaryScreen,
} from '#ui';
import type { Services } from './services.ts';
import { useGameSession, type OpenGame } from './useGameSession.ts';

type Screen = 'home' | 'levels' | 'game' | 'summary' | 'calendar' | 'statistics' | 'settings';

export function App({ services }: { services: Services }) {
  const { storage, stock, dailyPuzzle, updates, sounds, screenLock, today, clock } = services;
  const [screen, setScreen] = useState<Screen>('home');
  const [settings, setSettings] = useState(storage.settings.load);
  const [progress, setProgress] = useState(storage.progress.load);
  /** Rozpoczęta zwykła gra. */
  const [regular, setRegular] = useState(storage.game.load);
  const [daily, setDaily] = useState(storage.daily.load);

  const saveDaily = (day: Day, record: DailyRecords[Day]): void => {
    const updated = { ...daily, [day]: record };
    storage.daily.save(updated);
    setDaily(updated);
  };

  const save = ({ game, challenge }: OpenGame): void => {
    if (challenge !== null) {
      saveDaily(challenge, { status: 'started', game });
    } else {
      storage.game.save(game);
      setRegular(game);
    }
  };

  const complete = ({ game, challenge }: OpenGame): void => {
    const { level, elapsedMs } = game;
    const updated = recordCompletion(progress, { level, elapsedMs, day: today() });
    // Najpierw znika gra, żeby zamknięcie aplikacji w tej chwili nie zaliczyło jej dwa razy.
    if (challenge !== null) {
      saveDaily(challenge, { status: 'completed', level, elapsedMs, score: scoreOf(game) });
    } else {
      storage.game.save(null);
      setRegular(null);
    }
    storage.progress.save(updated);
    setProgress(updated);
    setScreen('summary');
  };

  const { open, start, discard, act } = useGameSession({
    save,
    onComplete: complete,
    onMove: (before, after) => {
      const effect = settings.sounds ? effectOf(before, after) : null;
      if (effect !== null) sounds.play(effect);
    },
    rules: rulesOf(settings),
    clock,
    isOpen: screen === 'game',
    showsTime: settings.results === 'always',
  });
  const streak = currentStreak(progress, today());

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.digitSize = settings.digitSize;
    root.dataset.animations = settings.animations ? 'on' : 'off';
    // Pasek stanu telefonu ma kolor tła aplikacji.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--page').trim());
  }, [settings]);

  useEffect(() => {
    stock.refill();
    return () => stock.stop();
  }, [stock]);

  useEffect(() => {
    updates.allow(screen === 'home');
  }, [updates, screen]);

  const keepsScreenOn = screen === 'game' && settings.keepScreenOn;
  useEffect(() => {
    screenLock.keepOn(keepsScreenOn);
  }, [screenLock, keepsScreenOn]);

  // Aplikacja bywa otwarta przez kilka dni, więc po powrocie trzeba sprawdzić, czy jest nowy dzień.
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);

  const goHome = (): void => setScreen('home');

  const play = (opened: OpenGame): void => {
    start(opened);
    setScreen('game');
  };

  const startNew = (level: Level): void => {
    play({ game: createGame(stock.take(level)), challenge: null });
    stock.refill();
  };

  const playChallenge = (day: Day): void => {
    const record = daily[day];
    if (record?.status === 'completed') {
      setScreen('calendar');
      return;
    }
    const game = record?.game ?? createGame(dailyPuzzle(day, settings.dailyLevel));
    play({ game, challenge: day });
  };

  const endGame = (): void => {
    const { challenge } = open!;
    discard();
    if (challenge !== null) {
      const updated = Object.fromEntries(Object.entries(daily).filter(([day]) => day !== challenge));
      storage.daily.save(updated);
      setDaily(updated);
    } else {
      storage.game.save(null);
      setRegular(null);
    }
    goHome();
  };

  const changeSettings = (changed: Settings): void => {
    storage.settings.save(changed);
    setSettings(changed);
  };

  switch (screen) {
    case 'home': {
      const record = daily[today()];
      const level = record?.status === 'started' ? record.game.level : record?.level;
      return (
        <HomeScreen
          unfinished={regular?.level ?? null}
          challenge={{ status: record?.status ?? 'new', level: level ?? settings.dailyLevel }}
          streak={streak}
          onContinue={() => play({ game: regular!, challenge: null })}
          onNewGame={() => setScreen('levels')}
          onChallenge={() => playChallenge(today())}
          onCalendar={() => setScreen('calendar')}
          onStatistics={() => setScreen('statistics')}
          onSettings={() => setScreen('settings')}
        />
      );
    }
    case 'levels':
      return (
        <LevelScreen hasUnfinished={regular !== null} onChoose={startNew} onBack={goHome} />
      );
    case 'game':
      return (
        <GameScreen
          game={open!.game}
          challenge={open!.challenge}
          settings={settings}
          onAction={act}
          onExit={goHome}
          onEnd={endGame}
        />
      );
    case 'summary':
      return (
        <SummaryScreen
          game={open!.game}
          challenge={open!.challenge}
          results={settings.results}
          streak={streak}
          onNewGame={() => setScreen('levels')}
          onHome={goHome}
        />
      );
    case 'calendar':
      return (
        <CalendarScreen
          today={today()}
          records={daily}
          level={settings.dailyLevel}
          results={settings.results}
          onPlay={playChallenge}
          onBack={goHome}
        />
      );
    case 'statistics':
      return <StatisticsScreen progress={progress} streak={streak} onBack={goHome} />;
    case 'settings':
      return <SettingsScreen settings={settings} onChange={changeSettings} onBack={goHome} />;
  }
}
