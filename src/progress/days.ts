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

/** Miesiąc w zapisie `RRRR-MM`. Tak samo jak dzień daje się porównywać jak tekst. */
export type Month = string;

export const monthOf = (day: Day): Month => day.slice(0, 7);

export function shiftMonth(month: Month, by: number): Month {
  const [year, number] = month.split('-').map(Number) as [number, number];
  return new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7);
}

/** Wszystkie dni miesiąca po kolei. */
export function daysIn(month: Month): Day[] {
  const days: Day[] = [];
  for (let day = `${month}-01`; monthOf(day) === month; day = nextDay(day)) days.push(day);
  return days;
}

/** Dzień tygodnia od 0 (poniedziałek) do 6 (niedziela). */
export const weekdayOf = (day: Day): number => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
