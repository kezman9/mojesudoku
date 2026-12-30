import { describe, expect, it } from 'vitest';
import { createRandom, randomInt, shuffle } from './random.ts';

const take = (seed: string, count: number): number[] => {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => random());
};

describe('createRandom', () => {
  it('daje ten sam ciąg dla tego samego ziarna', () => {
    expect(take('2026', 100)).toEqual(take('2026', 100));
  });

  it('daje różne ciągi dla podobnych ziaren', () => {
    const days = Array.from({ length: 31 }, (_, day) => take(`2026-01-${day + 1}`, 1)[0]);
    expect(new Set(days).size).toBe(31);
  });

  // Zmiana tych wartości zmieniłaby opublikowane codzienne wyzwania.
  it('nie zmienia ciągu między wersjami aplikacji', () => {
    expect(take('2026-01-01', 3)).toEqual([
      0.900545729091391, 0.48155506886541843, 0.09119733166880906,
    ]);
  });
});

describe('randomInt', () => {
  it('losuje wszystkie wartości równomiernie i nie wychodzi poza zakres', () => {
    const random = createRandom('zakres');
    const counts = new Map<number, number>();
    for (let i = 0; i < 9000; i++) {
      const value = randomInt(random, 9);
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    expect([...counts.keys()].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(Math.min(...counts.values())).toBeGreaterThan(850);
    expect(Math.max(...counts.values())).toBeLessThan(1150);
  });
});

describe('shuffle', () => {
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  it('zachowuje elementy i nie zmienia oryginału', () => {
    const shuffled = shuffle(createRandom('2026'), items);
    expect(shuffled).not.toEqual(items);
    expect([...shuffled].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('osiąga każdą kolejność', () => {
    const random = createRandom('2026');
    const orders = Array.from({ length: 200 }, () => shuffle(random, [1, 2, 3]).join(''));
    expect(new Set(orders).size).toBe(6);
  });
});
