/** Granice modułów. Opis dla ludzi: docs/ARCHITEKTURA.md, „Dozwolone zależności”. */

export const MODULES = [
  'engine',
  'puzzles',
  'game',
  'progress',
  'storage',
  'platform',
  'ui',
  'app',
] as const;
export type ModuleName = (typeof MODULES)[number];

interface Access {
  /** Moduły, z których wolno importować wszystko. */
  full: readonly ModuleName[];
  /** Moduły, z których wolno importować tylko typy. */
  typesOnly: readonly ModuleName[];
  /** Czy wolno używać pakietów npm. */
  packages: boolean;
}

export const ACCESS: Record<ModuleName | 'cli', Access> = {
  engine: { full: [], typesOnly: [], packages: false },
  puzzles: { full: ['engine'], typesOnly: [], packages: false },
  game: { full: ['engine'], typesOnly: [], packages: false },
  progress: { full: [], typesOnly: ['engine'], packages: false },
  storage: {
    full: [],
    typesOnly: ['engine', 'puzzles', 'game', 'progress'],
    packages: false,
  },
  platform: { full: [], typesOnly: [], packages: true },
  ui: { full: ['game', 'progress'], typesOnly: ['engine'], packages: true },
  app: {
    full: ['engine', 'puzzles', 'game', 'progress', 'storage', 'platform', 'ui'],
    typesOnly: [],
    packages: true,
  },
  cli: { full: ['engine', 'puzzles'], typesOnly: [], packages: true },
};

/** Moduły, w których czas i losowość muszą przychodzić jako parametry. */
export const PURE_MODULES: readonly ModuleName[] = ['engine', 'game', 'progress'];

interface RestrictedPattern {
  regex: string;
  message: string;
  allowTypeImports?: boolean;
}

export function restrictedImports(
  name: ModuleName | 'cli',
  options: { isTest: boolean },
): RestrictedPattern[] {
  const access = ACCESS[name];
  const forbidden = MODULES.filter((m) => !access.full.includes(m) && !access.typesOnly.includes(m));

  const patterns: RestrictedPattern[] = [
    {
      regex: `^(\\.\\.?/)+(src/)?(${MODULES.join('|')})(/|$)`,
      message: 'Importuj inny moduł przez jego publiczne wejście, np. #engine.',
    },
    {
      regex: `^#(${forbidden.join('|')})$`,
      message: `Moduł „${name}” nie może zależeć od tego modułu (docs/ARCHITEKTURA.md).`,
    },
  ];
  if (access.typesOnly.length > 0) {
    patterns.push({
      regex: `^#(${access.typesOnly.join('|')})$`,
      message: `Moduł „${name}” może stąd importować tylko typy (import type).`,
      allowTypeImports: true,
    });
  }
  if (!access.packages && !options.isTest) {
    patterns.push({
      regex: '^[^.#]',
      message: `Moduł „${name}” nie używa pakietów zewnętrznych.`,
    });
  }
  return patterns;
}
