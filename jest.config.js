export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/test', '<rootDir>/mocks', '<rootDir>/scripts'],
  collectCoverageFrom: [
    'src/shared/money/**/*.js',
    'src/modules/**/domain/**/*.js',
    '!**/*.spec.js',
  ],
  coverageThreshold: { global: { lines: 70.01 } },
};
