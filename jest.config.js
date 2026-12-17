export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/test'],
  collectCoverageFrom: [
    'src/shared/money/**/*.js',
    'src/modules/**/domain/**/*.js',
    '!**/*.spec.js',
  ],
  coverageThreshold: { global: { lines: 70.01 } },
};
