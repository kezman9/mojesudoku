import { ESLint } from 'eslint';
import { beforeAll, describe, expect, it } from 'vitest';

const eslint = new ESLint();

async function brokenRules(filePath: string, code: string): Promise<(string | null)[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).map((message) => message.ruleId);
}

// Pierwsze użycie wczytuje ESLint z wtyczkami, co trwa kilka sekund.
beforeAll(() => brokenRules('src/engine/x.ts', 'export {};'), 30_000);

const IMPORTS = '@typescript-eslint/no-restricted-imports';

describe('granice modułów', () => {
  it.each([
    ['silnik nie zna interfejsu', 'src/engine/x.ts', "export * from '#ui';"],
    ['silnik nie używa pakietów', 'src/engine/x.ts', "export * from 'react';"],
    ['gra nie zna zapisu', 'src/game/x.ts', "export * from '#storage';"],
    ['interfejs bierze z silnika tylko typy', 'src/ui/x.ts', "export { a } from '#engine';"],
    ['zakaz omijania index.ts', 'src/game/x.ts', "export * from '../engine/board.ts';"],
    ['zakaz omijania index.ts z podfolderu', 'src/ui/a/x.ts', "export * from '../../game/x.ts';"],
    ['CLI nie zna interfejsu', 'cli/x.ts', "export * from '#ui';"],
    ['CLI nie omija index.ts', 'cli/x.ts', "export * from '../src/engine/board.ts';"],
  ])('odrzuca: %s', async (_name, file, code) => {
    expect(await brokenRules(file, code)).toEqual([IMPORTS]);
  });

  it.each([
    ['gra używa silnika', 'src/game/x.ts', "export * from '#engine';"],
    ['interfejs bierze typ z silnika', 'src/ui/x.ts', "export type { A } from '#engine';"],
    ['plik z tego samego modułu', 'src/engine/techniques/x.ts', "export * from '../board.ts';"],
    ['test używa vitest', 'src/engine/x.test.ts', "export { it } from 'vitest';"],
    ['CLI używa silnika', 'cli/x.ts', "export * from '#engine';"],
  ])('dopuszcza: %s', async (_name, file, code) => {
    expect(await brokenRules(file, code)).toEqual([]);
  });
});

describe('powtarzalność czystych modułów', () => {
  it.each([
    ['Math.random()', 'no-restricted-properties'],
    ['Date.now()', 'no-restricted-properties'],
    ['new Date()', 'no-restricted-syntax'],
  ])('odrzuca %s w silniku', async (expression, rule) => {
    expect(await brokenRules('src/engine/x.ts', `export const a = ${expression};`)).toEqual([rule]);
  });

  it('dopuszcza datę podaną jako parametr', async () => {
    const code = 'export const day = (ms: number) => new Date(ms);';
    expect(await brokenRules('src/progress/x.ts', code)).toEqual([]);
  });
});
