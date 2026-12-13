const base = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');

/**
 * Extends Playwright's `test` with ready-made page objects, so specs ask for
 * `loginPage` or `dashboardPage` instead of constructing them by hand.
 */
const test = base.test.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
});

module.exports = { test, expect: base.expect };
