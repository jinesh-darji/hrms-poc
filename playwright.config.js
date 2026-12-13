import os from 'node:os';
import { defineConfig, devices } from '@playwright/test';
import config from './utils/config.js';
import allureCategories from './config/allure-categories.js';

// Desktop Chrome with a larger viewport, so OrangeHRM shows its full desktop layout.
const desktopChrome = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } };

export default defineConfig({
  testDir: './tests',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  forbidOnly: config.isCI,
  retries: config.isCI ? 2 : 1,
  // The public demo site is shared and slow; one worker keeps runs stable.
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        // Report test steps and assertions, not every low-level Playwright call.
        detail: false,
        reportMatchers: true,
        suiteTitle: true,
        categories: allureCategories,
        environmentInfo: {
          'Base URL': config.baseUrl,
          'Node.js': process.version,
          OS: `${os.type()} ${os.release()}`,
        },
      },
    ],
  ],
  use: {
    baseURL: config.baseUrl,
    headless: true,
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.js/,
      use: desktopChrome,
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      use: {
        ...desktopChrome,
        storageState: config.adminAuthFile,
      },
    },
  ],
});
