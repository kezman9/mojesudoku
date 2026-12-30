import type { Digit, Level, Step, UnitId } from '#engine';
import type { Hint } from '#game';

export const LEVEL_NAMES: Readonly<Record<Level, string>> = {
  easy: 'Łatwy',
  medium: 'Średni',
  hard: 'Trudny',
  expert: 'Ekspert',
  master: 'Mistrzowski',
  extreme: 'Ekstremalny',
};

/** Od najłatwiejszego. */
export const LEVEL_ORDER = Object.keys(LEVEL_NAMES) as Level[];

/** `4:05` albo `1:02:03`. */
export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const pad = (value: number): string => String(value).padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const rest = pad(seconds % 60);
  return hours > 0 ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`;
}

export const formatDays = (count: number): string => (count === 1 ? '1 dzień' : `${count} dni`);

const list = (digits: readonly Digit[]): string =>
  digits.length < 2 ? digits.join('') : `${digits.slice(0, -1).join(', ')} i ${digits.at(-1)}`;

const IN_UNIT: Readonly<Record<UnitId['kind'], string>> = {
  row: 'w tym rzędzie',
  column: 'w tej kolumnie',
  box: 'w tym bloku',
};
const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** Jedna strona wskazówki. Teksty są krótkie, bo na telefonie mieszczą się bez przewijania. */
export function explainStep(step: Step, isOnly: boolean): string {
  const { digits, units } = step;
  const digit = digits[0]!;
  const where = units[0] ? IN_UNIT[units[0].kind] : '';
  switch (step.technique) {
    case 'hiddenSingle':
      return `${capitalize(where)} cyfra ${digit} pasuje już tylko do jednego pola.`;
    case 'nakedSingle':
      return isOnly
        ? `Do tego pola pasuje tylko ${digit}. Inne cyfry są już w jego rzędzie, kolumnie lub bloku.`
        : `Do tego pola pasuje już tylko ${digit}. Pozostałe cyfry odpadły.`;
    case 'lockedCandidates':
      return (
        `${capitalize(where)} cyfra ${digit} pasuje tylko do zaznaczonych pól. ` +
        'Dlatego w przekreślonych polach jej nie będzie.'
      );
    case 'nakedPair':
    case 'nakedTriple':
      return (
        `Zaznaczone pola na pewno zajmą cyfry ${list(digits)}. ` +
        'Dlatego w przekreślonych polach ich nie będzie.'
      );
    case 'hiddenPair':
    case 'hiddenTriple':
      return (
        `${capitalize(where)} cyfry ${list(digits)} pasują tylko do zaznaczonych pól. ` +
        'Dlatego żadna inna cyfra tam nie trafi.'
      );
    case 'xWing':
    case 'swordfish': {
      const lines = units[0]!.kind === 'row' ? 'rzędach' : 'kolumnach';
      const count = units.length === 4 ? 'dwóch' : 'trzech';
      return (
        `W ${count} ${lines} cyfra ${digit} pasuje tylko do zaznaczonych pól. ` +
        'Dlatego w przekreślonych polach jej nie będzie.'
      );
    }
    case 'xyWing':
      return (
        `W jednym z zaznaczonych pól na pewno będzie ${digits[2]}. ` +
        'Dlatego w przekreślonych polach tej cyfry nie będzie.'
      );
  }
}

export function explainHint(hint: Hint, page: number): string {
  if (hint.kind === 'mistake') return 'W zaznaczonym polu jest błędna cyfra. Najpierw ją usuńmy.';
  return explainStep(hint.steps[page]!, hint.steps.length === 1);
}

export function describeCell(options: {
  cell: number;
  value: number;
  notes: readonly Digit[];
  isGiven: boolean;
  isWrong: boolean;
}): string {
  const { cell, value, notes, isGiven, isWrong } = options;
  const place = `Rząd ${Math.floor(cell / 9) + 1}, kolumna ${(cell % 9) + 1}`;
  if (value === 0) {
    return notes.length > 0 ? `${place}, notatki ${list(notes)}` : `${place}, puste`;
  }
  const kind = isGiven ? ', cyfra startowa' : isWrong ? ', błędna' : '';
  return `${place}, ${value}${kind}`;
}
