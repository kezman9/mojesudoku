import { describe, expect, it } from 'vitest';
import { createRandom, findSolutions, formatBoard, LEVELS, parseBoard, verifyPuzzle } from '#engine';
import { BANK_V1 } from './bank.v1.ts';
import { puzzleFromBank, withSolution } from './bank.ts';

describe('bank', () => {
  it.each(LEVELS)('ma 200 różnych, poprawnych plansz na poziomie: %s', (level) => {
    const invalid = BANK_V1[level].flatMap((text) => {
      const puzzle = parseBoard(text);
      const problems = verifyPuzzle({ level, puzzle, solution: findSolutions(puzzle, 1)[0]! });
      return problems.length > 0 ? [{ text, problems }] : [];
    });
    expect(invalid).toEqual([]);
    expect(new Set(BANK_V1[level]).size).toBe(200);
  }, 60_000);
});

it('przekształcona plansza z banku zachowuje poziom i ma swoje rozwiązanie', () => {
  const random = createRandom('bank');
  for (const level of LEVELS) {
    const generated = puzzleFromBank(level, random);
    expect(verifyPuzzle(generated)).toEqual([]);
    expect(BANK_V1[level]).not.toContain(formatBoard(generated.puzzle));
  }
});

it('odrzuca planszę bez jedynego rozwiązania', () => {
  expect(withSolution('easy', parseBoard('.'.repeat(81)))).toBeNull();
  expect(withSolution('easy', parseBoard(`55${'.'.repeat(79)}`))).toBeNull();
});
