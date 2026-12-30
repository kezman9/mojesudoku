import type { Linter } from 'eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import { MODULES, PURE_MODULES, restrictedImports } from './config/boundaries.ts';

const boundaries = [...MODULES, 'cli' as const].flatMap((name) => {
  const folder = name === 'cli' ? 'cli' : `src/${name}`;
  const rule = (isTest: boolean): Linter.RulesRecord => ({
    '@typescript-eslint/no-restricted-imports': [
      'error',
      { patterns: restrictedImports(name, { isTest }) },
    ],
  });
  return [
    { files: [`${folder}/**/*.{ts,tsx}`], rules: rule(false) },
    { files: [`${folder}/**/*.test.{ts,tsx}`], rules: rule(true) },
  ];
});

const passAsParameter = 'Przekaż czas lub losowość jako parametr.';

export default defineConfig(
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results', '.claude']),
  tseslint.configs.recommended,
  {
    files: ['src/{ui,app}/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': { rules: reactHooks.rules } },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  boundaries,
  {
    files: PURE_MODULES.map((name) => `src/${name}/**/*.ts`),
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: passAsParameter },
        { object: 'Date', property: 'now', message: passAsParameter },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "NewExpression[callee.name='Date'][arguments.length=0]",
          message: passAsParameter,
        },
      ],
    },
  },
);
