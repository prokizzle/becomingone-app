/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': ['babel-jest', { rootMode: 'upward' }],
  },
  transformIgnorePatterns: [],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    // src/supabase/config.ts imports react-native-url-polyfill/auto at module
    // load; the real module reads react-native's Platform.Version (undefined
    // under Jest) and throws. jsdom already provides a global URL, so map the
    // auto-polyfill to a no-op. Only affects tests that transitively load config.
    '^react-native-url-polyfill/auto$': '<rootDir>/__mocks__/react-native-url-polyfill-auto.js',
  },
  setupFiles: ['./jest.setup.ts'],
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.test.*',
    // Supabase network glue is integration-shaped (native client construction +
    // module-load env throw), not pure units — tested via the typed mappers and
    // manual smoke.
    '!src/supabase/config.ts',
    '!src/supabase/content.ts',
    '!src/supabase/reflections.ts',
    '!src/supabase/auth.ts',
  ],
  coverageThreshold: {
    global: {
      statements: 14,
      branches: 12,
      functions: 11,
      lines: 13,
    },
  },
};
