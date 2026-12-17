import { expect, test } from '@jest/globals';
import { loadSettings } from '../src/shared/config/settings.js';

// This file lives in test/, so CI proves that Jest picks up tests in that folder too.
test('a missing database setting stops startup before the app runs', () => {
  expect(() => loadSettings({ NODE_ENV: 'development' }))
    .toThrow('Missing required setting DB_HOST');
});
