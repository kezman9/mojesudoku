/** Zwraca kolejne liczby z przedziału [0, 1), tak jak `Math.random`. */
export type Random = () => number;

/**
 * Generator z ziarnem: to samo ziarno zawsze daje ten sam ciąg.
 *
 * Od tego ciągu zależą codzienne wyzwania, więc po ich publikacji nie wolno zmieniać
 * działania żadnej funkcji z tego pliku.
 */
export function createRandom(seed: string): Random {
  let state = hash(seed);
  // Algorytm mulberry32.
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Skrót xmur3: rozprasza podobne ziarna, np. sąsiednie daty. */
function hash(text: string): number {
  let value = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    value = Math.imul(value ^ text.charCodeAt(i), 3432918353);
    value = (value << 13) | (value >>> 19);
  }
  value = Math.imul(value ^ (value >>> 16), 2246822507);
  value = Math.imul(value ^ (value >>> 13), 3266489909);
  return value ^ (value >>> 16);
}

/** Losowa liczba całkowita od 0 do `limit - 1`. */
export function randomInt(random: Random, limit: number): number {
  return Math.floor(random() * limit);
}

/** Zwraca potasowaną kopię (Fisher–Yates). */
export function shuffle<T>(random: Random, items: readonly T[]): T[] {
  const result = [...items];
  for (let last = result.length - 1; last > 0; last--) {
    const picked = randomInt(random, last + 1);
    [result[last], result[picked]] = [result[picked]!, result[last]!];
  }
  return result;
}
