import { useState } from 'react';
import type { Level } from '#engine';
import type { Settings } from '#game';
import { daysIn, monthOf, shiftMonth, weekdayOf, type Day } from '#progress';
import { NEXT_ICON, PREVIOUS_ICON } from './icons.tsx';
import { PageHeader } from './PageHeader.tsx';
import { formatDay, formatMonth, formatTime, LEVEL_NAMES, WEEKDAYS } from './texts.ts';

/** Stan wyzwania z jednego dnia. Nierozpoczęte nie ma wpisu. */
export type ChallengeRecord =
  | { status: 'started'; game: { level: Level } }
  | { status: 'completed'; level: Level; elapsedMs: number; score: number };

interface CalendarScreenProps {
  today: Day;
  records: Readonly<Record<Day, ChallengeRecord>>;
  /** Poziom nierozpoczętych wyzwań. */
  level: Level;
  results: Settings['results'];
  onPlay: (day: Day) => void;
  onBack: () => void;
}

export function CalendarScreen(props: CalendarScreenProps) {
  const { today, records, level, results, onPlay, onBack } = props;
  const [chosen, setChosen] = useState(today);
  const [month, setMonth] = useState(monthOf(today));
  const days = daysIn(month);
  const record = records[chosen];

  return (
    <main className="page">
      <PageHeader title="Kalendarz wyzwań" onBack={onBack} />
      <div className="month">
        <button
          type="button"
          className="icon-button"
          aria-label="Poprzedni miesiąc"
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          {PREVIOUS_ICON}
        </button>
        <h2 aria-live="polite">{formatMonth(month)}</h2>
        <button
          type="button"
          className="icon-button"
          aria-label="Następny miesiąc"
          disabled={month >= monthOf(today)}
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          {NEXT_ICON}
        </button>
      </div>

      <div className="calendar">
        {WEEKDAYS.map((name) => (
          <span key={name} className="weekday" aria-hidden="true">
            {name}
          </span>
        ))}
        {days.map((day, index) => {
          const status = records[day]?.status;
          return (
            <button
              key={day}
              type="button"
              className={['day', status, day === today && 'today'].filter(Boolean).join(' ')}
              style={index === 0 ? { gridColumnStart: weekdayOf(day) + 1 } : undefined}
              disabled={day > today}
              aria-pressed={day === chosen}
              aria-label={
                formatDay(day) +
                (status === 'completed' ? ', ukończone' : status === 'started' ? ', rozpoczęte' : '')
              }
              onClick={() => setChosen(day)}
            >
              {index + 1}
              {/* Znak, żeby stan nie zależał od samego koloru. */}
              <span className="day-mark">
                {status === 'completed' ? '✓' : status === 'started' ? '…' : ''}
              </span>
            </button>
          );
        })}
      </div>

      <section className="challenge" aria-label="Wybrany dzień" aria-live="polite">
        <p>
          <strong>{chosen === today ? `Dzisiaj, ${formatDay(chosen)}` : formatDay(chosen)}</strong>
          <br />
          {record?.status === 'completed'
            ? `Ukończone: ${LEVEL_NAMES[record.level]}`
            : LEVEL_NAMES[record?.game.level ?? level]}
          {record?.status === 'completed' &&
            results !== 'never' &&
            ` · ${formatTime(record.elapsedMs)} · ${record.score} pkt`}
        </p>
        {record?.status !== 'completed' && (
          <button type="button" className="button primary" onClick={() => onPlay(chosen)}>
            {record === undefined ? 'Zagraj' : 'Graj dalej'}
          </button>
        )}
      </section>
    </main>
  );
}
