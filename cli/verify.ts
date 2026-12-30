/** Generuje plansze i sprawdza je obydwoma solverami. Opis: docs/SILNIK.md, „Skrypt weryfikujący”. */
import { parseArgs } from 'node:util';
import { LEVELS, type Level } from '#engine';
import type { JobResult } from './generate-worker.ts';
import { runJobs } from './pool.ts';

const { values } = parseArgs({
  options: {
    count: { type: 'string', default: '50' },
    seed: { type: 'string', default: '2026' },
    level: { type: 'string' },
  },
});

const count = Number(values.count);
if (!Number.isInteger(count) || count < 1) fail('--count musi być dodatnią liczbą całkowitą');
if (values.level !== undefined && !isLevel(values.level)) {
  fail(`--level musi być jednym z: ${LEVELS.join(', ')}`);
}
const levels = LEVELS.filter((level) => values.level === undefined || level === values.level);

const results = await runJobs(
  levels.flatMap((level) =>
    Array.from({ length: count }, (_, i) => ({ level, seed: `${values.seed}/${level}/${i}` })),
  ),
);

const seen = new Set<string>();
const failures: string[] = [];
for (const { seed, puzzle, problems } of results) {
  const found: string[] = [...problems];
  if (seen.has(puzzle)) found.push('duplicate');
  seen.add(puzzle);
  if (found.length > 0) failures.push(`${seed}  ${puzzle}  ${found.join(', ')}`);
}

console.table(
  Object.fromEntries(levels.map((level) => [level, summary(results.filter((r) => r.level === level))])),
);
console.log('Udział plansz, w których potrzebna była technika [%]:');
console.table(
  Object.fromEntries(levels.map((level) => [level, usage(results.filter((r) => r.level === level))])),
);

if (failures.length > 0) {
  console.error(`Błędne plansze (${failures.length}), ziarno i plansza:\n${failures.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Wszystkie plansze są poprawne: ${results.length}`);
}

function summary(rows: JobResult[]): Record<string, number> {
  const times = rows.map((row) => row.milliseconds).sort((a, b) => a - b);
  const givens = rows.map((row) => row.givens);
  return {
    plansze: rows.length,
    poprawne: rows.filter((row) => row.problems.length === 0).length,
    'mediana [ms]': Math.round(times[Math.floor(times.length / 2)]!),
    'maks. [ms]': Math.round(times.at(-1)!),
    'cyfry min.': Math.min(...givens),
    'cyfry maks.': Math.max(...givens),
  };
}

function usage(rows: JobResult[]): Record<string, number> {
  const share: Record<string, number> = {};
  for (const technique of rows.flatMap((row) => row.techniques)) {
    share[technique] = (share[technique] ?? 0) + 100 / rows.length;
  }
  return Object.fromEntries(Object.entries(share).map(([key, value]) => [key, Math.round(value)]));
}

function isLevel(text: string): text is Level {
  return (LEVELS as readonly string[]).includes(text);
}

function fail(message: string): never {
  console.error(message);
  process.exit(2);
}
