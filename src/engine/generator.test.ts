import { describe, expect, it } from 'vitest';
import { formatBoard, isSolved } from './board.ts';
import { generatePuzzle, MIN_GIVENS, randomSolution, tryGenerate } from './generator.ts';
import { LEVELS, type Level } from './logic.ts';
import { createRandom } from './random.ts';
import { verifyPuzzle } from './verify.ts';

/** Ziarna, które trafiają za pierwszym razem. Przypadkowe ziarno mogłoby szukać kilka sekund. */
const LUCKY_SEEDS: Record<Level, string> = {
  easy: 'easy-0',
  medium: 'medium-45',
  hard: 'hard-0',
  expert: 'expert-37',
  master: 'master-33',
  extreme: 'extreme-11',
};

it('losuje różne pełne plansze', () => {
  const random = createRandom('solutions');
  const boards = Array.from({ length: 20 }, () => randomSolution(random));
  expect(boards.every(isSolved)).toBe(true);
  expect(new Set(boards.map(formatBoard)).size).toBe(20);
});

describe('tryGenerate', () => {
  it.each(LEVELS)('tworzy poprawną planszę na poziomie: %s', (level) => {
    const generated = tryGenerate(createRandom(LUCKY_SEEDS[level]), level);
    expect(generated?.level).toBe(level);
    expect(verifyPuzzle(generated!)).toEqual([]);
  });

  it('zatrzymuje się na progu cyfr startowych', () => {
    const { puzzle } = tryGenerate(createRandom(LUCKY_SEEDS.easy), 'easy')!;
    expect(puzzle.filter((value) => value !== 0)).toHaveLength(MIN_GIVENS.easy);
  });

  it('odrzuca próbę, która daje łatwiejszą planszę', () => {
    expect(tryGenerate(createRandom('medium-0'), 'medium')).toBeNull();
  });
});

it('to samo ziarno daje tę samą planszę, a inne inną', () => {
  const generate = (seed: string) => generatePuzzle(createRandom(seed), 'hard');
  expect(generate('a')).toEqual(generate('a'));
  expect(generate('a')).not.toEqual(generate('b'));
});
