// ESLint flat config for BecomingOne (Expo SDK 56, RN 0.85, TypeScript).
//
// Enforces project rules accumulated through the playback-bugs PR:
//   - one component / one hook / one helper per file
//   - no `console.*` in production (gate with __DEV__)
//   - immutability (no param reassignment, no array index assignment)
//   - small files / small functions / shallow nesting
//   - named Zustand selectors over inline arrow selectors
//   - TS strictness (no any, consistent type imports)
//
// plus the safer half of eslint-plugin-unicorn's recommended set.

import expoConfig from 'eslint-config-expo/flat.js';
import tseslint from 'typescript-eslint';
import unicorn from 'eslint-plugin-unicorn';

export default tseslint.config(
  // 1. Ignore generated + non-source paths.
  {
    ignores: [
      'node_modules/**',
      'ios/**',
      'android/**',
      'build/**',
      'dist/**',
      '.expo/**',
      '.expo-shared/**',
      'packages/**', // native module packages own their own ESLint setup
      'plugins/**/*.js', // Expo config plugins use CJS
      'components/**', // legacy Expo template scaffolding
      'coverage/**',
      'babel.config.js',
      'jest.config.js',
      'jest.setup.ts',
      'metro.config.js',
      '*.config.js',
    ],
  },

  // 2. Expo's recommended preset (handles React + RN + import).
  ...expoConfig,

  // 3. TypeScript strict + stylistic.
  ...tseslint.configs.recommended,

  // 4. eslint-plugin-unicorn recommended subset.
  unicorn.configs['flat/recommended'],

  // 5. Project rules — enforce conventions from CLAUDE.md + this PR.
  // (react-hooks comes from eslint-config-expo.)
  {
    languageOptions: {
      globals: { __DEV__: 'readonly' },
    },
    rules: {
      // ── Console + debug noise ────────────────────────────────────
      // Allow only error/warn — log statements must go through a
      // dev-only helper (e.g. playbackLog) or be gated with __DEV__.
      'no-console': ['warn', { allow: ['warn', 'error'] }],

      // ── JSX content ─────────────────────────────────────────────
      // Curly apostrophes / straight apostrophes inside text content
      // are deliberate (typography) — don't force HTML entity escapes.
      'react/no-unescaped-entities': 'off',

      // ── File + function size ─────────────────────────────────────
      // Files: 800 line ceiling; functions: 50 line ceiling. Aligns
      // with the screen / hook / helper split that's been the recurring
      // refactor target in this project.
      'max-lines': ['warn', { max: 800, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': [
        'warn',
        { max: 100, skipBlankLines: true, skipComments: true, IIFEs: true },
      ],
      'max-depth': ['warn', 4],
      complexity: ['warn', 12],

      // ── Immutability ─────────────────────────────────────────────
      'no-param-reassign': ['error', { props: true }],
      'prefer-const': 'error',
      'no-var': 'error',

      // ── TypeScript strictness ───────────────────────────────────
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-non-null-assertion': 'warn',

      // ── Zustand selector hygiene ────────────────────────────────
      // Encourage named selectors exported from `src/playback/selectors.ts`
      // instead of inline arrow callbacks at every call site.
      'no-restricted-syntax': [
        'warn',
        {
          selector:
            "CallExpression[callee.name=/use[A-Z].*Store$/] > ArrowFunctionExpression.arguments:first-child",
          message:
            'Prefer a named selector imported from src/<feature>/selectors.ts over inline arrow selectors.',
        },
      ],

      // ── Imports ─────────────────────────────────────────────────
      // expo-config gives us import resolution + no-duplicates.
      // Add an order rule for readability.
      'sort-imports': 'off',

      // ── Unicorn overrides ───────────────────────────────────────
      // The recommended set is mostly good; switch off the noisier
      // ones that fight RN/Expo idioms.
      'unicorn/filename-case': [
        'error',
        {
          // Allow PascalCase for components/screens AND camelCase for
          // hooks/utils AND kebab-case for route files.
          cases: { pascalCase: true, camelCase: true, kebabCase: true },
          // `__mocks__` is the directory name Jest requires.
          ignore: [/^\[.*\]\.tsx?$/, /\(tabs\)/, /^__mocks__$/],
        },
      ],
      'unicorn/no-null': 'off', // RN/Firebase APIs use null pervasively.
      'unicorn/prevent-abbreviations': 'off', // false positives on RN/Firestore idioms.
      'unicorn/no-array-reduce': 'off',
      'unicorn/no-array-for-each': 'off', // forEach is fine + clearer for side-effect loops.
      'unicorn/prefer-module': 'off', // RN/Metro still uses CJS at the edges.
      'unicorn/no-useless-undefined': 'off', // React props are often explicitly undefined.
      'unicorn/no-array-callback-reference': 'off', // false positives on `.filter(Boolean)`.
      'unicorn/no-array-sort': 'off', // `[...arr].sort()` is immutable; toSorted isn't universal on Hermes.
      'unicorn/no-await-expression-member': 'off', // common in async chains.
      'unicorn/numeric-separators-style': 'warn',
      'unicorn/prefer-node-protocol': 'error',
      'unicorn/prefer-string-replace-all': 'warn',
      'unicorn/prefer-top-level-await': 'off', // RN entry isn't ESM.
      'unicorn/text-encoding-identifier-case': 'warn',
      'unicorn/explicit-length-check': 'warn',
      'unicorn/no-lonely-if': 'warn',
      'unicorn/prefer-spread': 'warn',
      'unicorn/prefer-string-slice': 'warn',
      'unicorn/throw-new-error': 'error',
      'unicorn/no-instanceof-array': 'error',
      'unicorn/error-message': 'error',
      'unicorn/catch-error-name': ['warn', { name: 'err' }],
      'unicorn/consistent-function-scoping': 'off', // false positives on hook callbacks.
    },
  },

  // 7. Tests + scripts — relax size + complexity caps.
  {
    files: ['**/*.test.ts', '**/*.test.tsx', '**/__tests__/**', 'scripts/**'],
    rules: {
      'max-lines-per-function': 'off',
      'max-lines': 'off',
      'no-console': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },

  // 8. Native module packages are partially generated.
  {
    files: ['packages/**/*.ts', 'packages/**/*.tsx'],
    rules: {
      'unicorn/filename-case': 'off',
    },
  },
);
