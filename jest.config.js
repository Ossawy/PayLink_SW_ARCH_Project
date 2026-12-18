export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/test', '<rootDir>/mocks', '<rootDir>/scripts'],
  collectCoverageFrom: [
    'src/shared/money/**/*.js',
    'src/modules/**/domain/**/*.js',
    'src/modules/**/application/**/*.js',
    '!**/*.spec.js',
  ],
  coverageReporters: ['text', 'json-summary', 'lcov'],
  coverageThreshold: {
    global: { lines: 70.01 },
    './src/shared/money/': { lines: 70.01 },
    './src/modules/**/domain/**/*.js': { lines: 70.01 },
  },
};
