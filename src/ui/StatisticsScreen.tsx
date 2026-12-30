import { averageMs, type Progress } from '#progress';
import { PageHeader } from './PageHeader.tsx';
import { formatDays, formatTime, LEVEL_NAMES, LEVEL_ORDER } from './texts.ts';

interface StatisticsScreenProps {
  progress: Progress;
  streak: number;
  onBack: () => void;
}

export function StatisticsScreen({ progress, streak, onBack }: StatisticsScreenProps) {
  return (
    <main className="page">
      <PageHeader title="Statystyki" onBack={onBack} />
      <p>
        Seria dni z sudoku: <strong>{formatDays(streak)}</strong>
      </p>
      <table className="statistics">
        <thead>
          <tr>
            <th scope="col">Poziom</th>
            <th scope="col">Gry</th>
            <th scope="col">Najlepszy czas</th>
            <th scope="col">Średni czas</th>
          </tr>
        </thead>
        <tbody>
          {LEVEL_ORDER.map((level) => {
            const stats = progress.levels[level];
            return (
              <tr key={level}>
                <th scope="row">{LEVEL_NAMES[level]}</th>
                <td>{stats?.completed ?? 0}</td>
                <td>{stats ? formatTime(stats.bestMs) : '–'}</td>
                <td>{stats ? formatTime(averageMs(stats)) : '–'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}
