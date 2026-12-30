import { beforeEach, describe, expect, it } from 'vitest';
import { createEntry } from './entry.ts';

interface Pet {
  name: string;
  age: number;
}

const FALLBACK: Pet = { name: 'nikt', age: 0 };
const isPet = (data: unknown): data is Pet => {
  const pet = data as Pet | null;
  return typeof pet?.name === 'string' && typeof pet.age === 'number';
};

/** Wersja 1 miała samo imię, wersja 2 dodała wiek jako tekst, a wersja 3 zamieniła go na liczbę. */
const pets = createEntry<Pet>(localStorage, {
  key: 'pet',
  version: 3,
  migrations: {
    1: (name) => ({ name, age: '1' }),
    2: (data) => {
      const { name, age } = data as { name: string; age: string };
      return { name, age: Number(age) };
    },
  },
  isValid: isPet,
  fallback: FALLBACK,
});

beforeEach(() => localStorage.clear());

it('odczytuje to, co zapisano', () => {
  expect(pets.load()).toBe(FALLBACK);
  expect(pets.save({ name: 'Azor', age: 5 })).toBe(true);
  expect(pets.load()).toEqual({ name: 'Azor', age: 5 });
});

describe('starsze dane', () => {
  it.each([
    ['o dwie wersje', '{"version":1,"data":"Azor"}', 1],
    ['o jedną wersję', '{"version":2,"data":{"name":"Azor","age":"7"}}', 7],
  ])('przechodzą migracje: %s', (_name, saved, age) => {
    localStorage.setItem('pet', saved);
    expect(pets.load()).toEqual({ name: 'Azor', age });
  });
});

it.each([
  ['niepełny JSON', '{"version":3,"da'],
  ['pusty tekst', ''],
  ['null', 'null'],
  ['liczba', '7'],
  ['brak wersji', '{"data":{"name":"Azor","age":5}}'],
  ['zły kształt', '{"version":3,"data":{"name":"Azor"}}'],
  ['błąd w migracji', '{"version":2,"data":null}'],
  ['nieznana starsza wersja', '{"version":0,"data":{}}'],
  ['wersja z przyszłości', '{"version":4,"data":{"name":"Azor","age":5}}'],
])('uszkodzony wpis daje wartość domyślną: %s', (_name, saved) => {
  localStorage.setItem('pet', saved);
  expect(pets.load()).toBe(FALLBACK);
});

it('niedostępny lub pełny magazyn nie przerywa działania', () => {
  const broken = () => {
    throw new Error('QuotaExceededError');
  };
  const entry = createEntry<Pet>(
    { getItem: broken, setItem: broken, removeItem: broken },
    { key: 'pet', version: 1, isValid: isPet, fallback: FALLBACK },
  );
  expect(entry.load()).toBe(FALLBACK);
  expect(entry.save({ name: 'Azor', age: 5 })).toBe(false);
});
