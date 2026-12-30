/** Dzień kalendarzowy w zapisie `RRRR-MM-DD`. Taki zapis można porównywać jak tekst. */
export type Day = string;

/** Dzień według zegara i strefy czasowej urządzenia. */
export function dayOf(date: Date): Day {
  const pad = (value: number, length = 2): string => String(value).padStart(length, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Liczy w UTC, bo doba przy zmianie czasu ma 23 lub 25 godzin. */
export function nextDay(day: Day): Day {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, date + 1)).toISOString().slice(0, 10);
}
