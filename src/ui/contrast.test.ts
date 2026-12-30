import { describe, expect, it } from 'vitest';
import css from './styles.css?raw';

/** Zmienne z kolorami z pierwszej reguły o podanym selektorze. */
function colors(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const rule = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries(
    [...rule.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((match) => [match[1], match[2]]),
  );
}

/** Jasność według WCAG. */
function luminance(color: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const value = parseInt(color.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

const CELLS = ['cell', 'cell-area', 'cell-same', 'cell-selected', 'cell-hint'];
/** Tekst i wszystkie tła, na których się pojawia. */
const PAIRS: [string, string[]][] = [
  ['text', ['page', 'surface', ...CELLS]],
  ['entered', ['surface', ...CELLS]],
  ['wrong', ['cell-wrong']],
  ['accent', ['page', 'surface']],
  ['on-accent', ['accent']],
  ['on-danger', ['danger']],
  ['mark', CELLS],
  ['line-strong', ['cell']],
];

describe.each([
  ['jasny', ':root'],
  ['ciemny', ":root[data-theme='dark']"],
])('motyw %s', (_name, selector) => {
  const theme = colors(selector);

  it.each(PAIRS)('ma kontrast co najmniej 7:1 dla koloru %s', (text, backgrounds) => {
    const tooLow = backgrounds
      .map((background) => ({ background, ratio: contrast(theme[text]!, theme[background]!) }))
      .filter(({ ratio }) => !(ratio >= 7));
    expect(tooLow).toEqual([]);
  });
});
