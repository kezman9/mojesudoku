import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '#game';
import { CalendarScreen, type ChallengeRecord } from './CalendarScreen.tsx';
import { HomeScreen } from './HomeScreen.tsx';
import { SettingsScreen } from './SettingsScreen.tsx';
import { StatisticsScreen } from './StatisticsScreen.tsx';

afterEach(cleanup);

const ignore = (): void => {};
const button = (name: string | RegExp): HTMLButtonElement => screen.getByRole('button', { name });

describe('ekran główny', () => {
  it('prowadzi do Polany', () => {
    render(
      <HomeScreen
        unfinished={null}
        challenge={{ status: 'new', level: 'easy' }}
        streak={0}
        onContinue={ignore}
        onNewGame={ignore}
        onChallenge={ignore}
        onCalendar={ignore}
        onStatistics={ignore}
        onSettings={ignore}
      />,
    );
    const link = screen.getByRole('link', { name: 'Wróć do Polany' });
    expect(link.getAttribute('href')).toBe('https://kezman9.github.io/');
  });
});

describe('ustawienia', () => {
  let current: Settings;
  function Harness() {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    current = settings;
    return <SettingsScreen settings={settings} onChange={setSettings} onBack={ignore} />;
  }

  it('każde da się zmienić', () => {
    render(<Harness />);
    for (const name of [
      'Ciemny',
      'Największy',
      'Od razu cyfra',
      'Zawsze',
      'Ekspert',
    ]) {
      fireEvent.click(button(name));
      expect(button(name).getAttribute('aria-pressed')).toBe('true');
    }
    for (const item of screen.getAllByRole('switch')) fireEvent.click(item);

    expect(current).toMatchObject({
      theme: 'dark',
      digitSize: 'largest',
      hints: 'direct',
      results: 'always',
      dailyLevel: 'expert',
    });
    const names = Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[];
    expect(names.filter((name) => current[name] === DEFAULT_SETTINGS[name])).toEqual([]);
  });
});

it('statystyki pokazują liczbę gier oraz najlepszy i średni czas', () => {
  const progress = {
    levels: { hard: { completed: 2, bestMs: 60_000, totalMs: 180_000 } },
    streak: null,
  };
  render(<StatisticsScreen progress={progress} streak={0} onBack={ignore} />);
  const texts = (name: RegExp): (string | null)[] =>
    within(screen.getByRole('row', { name }))
      .getAllByRole('cell')
      .map(({ textContent }) => textContent);
  expect(texts(/Trudny/)).toEqual(['2', '1:00', '1:30']);
  expect(texts(/Łatwy/)).toEqual(['0', '–', '–']);
});

describe('kalendarz', () => {
  const RECORDS: Record<string, ChallengeRecord> = {
    '2026-04-30': { status: 'started', game: { level: 'hard' } },
    '2026-05-03': { status: 'completed', level: 'easy', elapsedMs: 65_000, score: 400 },
  };
  const open = (results: Settings['results'] = 'atEnd') => {
    const onPlay = vi.fn();
    render(
      <CalendarScreen
        today="2026-05-04"
        records={RECORDS}
        level="medium"
        results={results}
        onPlay={onPlay}
        onBack={ignore}
      />,
    );
    return onPlay;
  };

  it('zaczyna od dzisiaj i nie pozwala grać na zapas', () => {
    const onPlay = open();
    expect(screen.getByText('Dzisiaj, 4 maja')).toBeDefined();
    expect(button('5 maja').disabled).toBe(true);
    expect(button('Następny miesiąc').disabled).toBe(true);
    fireEvent.click(button('Zagraj'));
    expect(onPlay).toHaveBeenCalledWith('2026-05-04');
  });

  it('pokazuje rozpoczęte wyzwanie z poprzedniego miesiąca', () => {
    const onPlay = open();
    fireEvent.click(button('Poprzedni miesiąc'));
    expect(screen.getByRole('heading', { name: 'Kwiecień 2026' })).toBeDefined();
    fireEvent.click(button('30 kwietnia, rozpoczęte'));
    expect(screen.getByText(/Trudny/)).toBeDefined();
    fireEvent.click(button('Graj dalej'));
    expect(onPlay).toHaveBeenCalledWith('2026-04-30');
  });

  it('ukrywa czas i punkty ukończonych, gdy tak ustawiono', () => {
    open('never');
    fireEvent.click(button('3 maja, ukończone'));
    expect(screen.getByText(/Ukończone: Łatwy/)).toBeDefined();
    expect(screen.queryByText(/pkt/)).toBeNull();
  });
});
