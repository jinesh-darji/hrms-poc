const os = require('os');
const { defineConfig, devices } = require('@playwright/test');
const config = require('./utils/config');
const allureCategories = require('./config/allure-categories');

module.exports = defineConfig({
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
        detail: true,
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
    viewport: { width: 1440, height: 900 },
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
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        storageState: config.adminAuthFile,
      },
    },
  ],
});
