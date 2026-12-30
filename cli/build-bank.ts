/** Tworzy bank plansz dołączany do aplikacji. Opis: docs/SILNIK.md, „Skąd gra bierze planszę”. */
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { LEVELS } from '#engine';
import { runJobs } from './pool.ts';

const { values } = parseArgs({
  options: {
    version: { type: 'string' },
    count: { type: 'string', default: '200' },
  },
});
if (!/^\d+$/.test(values.version ?? '') || !/^[1-9]\d*$/.test(values.count)) {
  console.error('Użycie: npm run build:bank -- --version <numer> [--count <plansz na poziom>]');
  process.exit(2);
}

const path = fileURLToPath(new URL(`../src/puzzles/bank.v${values.version}.ts`, import.meta.url));
// Od banku zależą codzienne wyzwania z przeszłości, więc istniejącej wersji nie nadpisujemy.
if (existsSync(path)) {
  console.error(`Bank w wersji ${values.version} już istnieje: ${path}`);
  process.exit(2);
}

const results = await runJobs(
  LEVELS.flatMap((level) =>
    Array.from({ length: Number(values.count) }, (_, i) => ({
      level,
      seed: `bank/${values.version}/${level}/${i}`,
    })),
  ),
);

const invalid = results.filter((result) => result.problems.length > 0);
const unique = new Set(results.map((result) => result.puzzle)).size;
if (invalid.length > 0 || unique !== results.length) {
  console.error(`Błędne plansze: ${invalid.length}, powtórzone: ${results.length - unique}`);
  process.exit(1);
}

const lists = LEVELS.map((level) => {
  const puzzles = results.filter((result) => result.level === level);
  return `  ${level}: [\n${puzzles.map(({ puzzle }) => `    '${puzzle}',\n`).join('')}  ],\n`;
});
writeFileSync(
  path,
  `/** Plik utworzony przez \`npm run build:bank\`. Po publikacji nie wolno go zmieniać. */
import type { Level } from '#engine';

export const BANK_V${values.version}: Readonly<Record<Level, readonly string[]>> = {
${lists.join('')}};
`,
);
console.log(`Zapisano ${results.length} plansz: ${path}`);
