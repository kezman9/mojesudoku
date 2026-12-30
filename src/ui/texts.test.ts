import { describe, expect, it } from 'vitest';
import type { Step } from '#engine';
import {
  describeCell,
  explainHint,
  explainStep,
  formatDay,
  formatDays,
  formatMonth,
  formatTime,
  HINT_INTRO,
} from './texts.ts';

const step = (change: Partial<Step>): Step => ({
  technique: 'hiddenSingle',
  cells: [0],
  digits: [5],
  units: [{ kind: 'box', index: 0 }],
  placements: [],
  eliminations: [],
  ...change,
});

it('pokazuje czas', () => {
  expect([0, 65_900, 3_723_000].map(formatTime)).toEqual(['0:00', '1:05', '1:02:03']);
});

it('odmienia dni', () => {
  expect([1, 2, 5, 22].map(formatDays)).toEqual(['1 dzień', '2 dni', '5 dni', '22 dni']);
});

it('pokazuje daty', () => {
  expect(formatDay('2026-05-04')).toBe('4 maja');
  expect(formatMonth('2026-12')).toBe('Grudzień 2026');
});

it('opisuje pola dla czytnika ekranu', () => {
  const cell = { cell: 10, value: 0, notes: [], isGiven: false, isWrong: false };
  expect(describeCell(cell)).toBe('Rząd 2, kolumna 2, puste');
  expect(describeCell({ ...cell, notes: [1, 2, 7] })).toBe('Rząd 2, kolumna 2, notatki 1, 2 i 7');
  expect(describeCell({ ...cell, value: 5, isGiven: true })).toContain('5, cyfra startowa');
  expect(describeCell({ ...cell, value: 5, isWrong: true })).toContain('5, błędna');
});

describe('wskazówki', () => {
  const row = { kind: 'row', index: 0 } as const;
  const column = { kind: 'column', index: 0 } as const;
  const steps: Step[] = [
    step({}),
    step({ technique: 'nakedSingle', units: [] }),
    step({ technique: 'lockedCandidates', units: [column, row] }),
    step({ technique: 'nakedPair', digits: [1, 2] }),
    step({ technique: 'nakedTriple', digits: [1, 2, 3] }),
    step({ technique: 'hiddenPair', digits: [1, 2], units: [column] }),
    step({ technique: 'hiddenTriple', digits: [1, 2, 3], units: [column] }),
    step({ technique: 'xWing', units: [row, row, column, column] }),
    step({ technique: 'swordfish', units: [column, column, column, row, row, row] }),
    step({ technique: 'xyWing', digits: [1, 2, 3], units: [row, column] }),
  ];

  it('mają krótki tekst dla każdej techniki', () => {
    for (const item of steps) {
      for (const isOnly of [true, false]) {
        const text = explainStep(item, isOnly);
        expect(text).toMatch(/^[A-ZŁŚŻ].*\.$/);
        expect(text).not.toMatch(/undefined|null/);
        expect(text.length).toBeLessThanOrEqual(130);
      }
    }
  });

  it('na początku nie zdradzają cyfry', () => {
    const placement = { cell: 0, digit: 5 } as const;
    for (const path of [[steps[0]!], [steps[1]!], [steps[2]!, steps[0]!]]) {
      const text = explainHint({ kind: 'steps', steps: path, placement }, HINT_INTRO);
      expect(text).toMatch(/^[A-Z][^\d]*zaznaczon[^\d]*[.?]$/);
      expect(text.length).toBeLessThanOrEqual(130);
    }
  });

  it('mówią, czego dotyczą', () => {
    expect(explainStep(steps[0]!, true)).toBe(
      'W tym bloku cyfra 5 pasuje już tylko do jednego pola.',
    );
    expect(explainStep(steps[4]!, false)).toContain('cyfry 1, 2 i 3');
    expect(explainStep(steps[8]!, false)).toContain('W trzech kolumnach cyfra 5');
    expect(explainStep(steps[9]!, false)).toContain('będzie 3');
    expect(explainHint({ kind: 'mistake', cell: 1 }, 0)).toContain('błędna cyfra');
  });
});
