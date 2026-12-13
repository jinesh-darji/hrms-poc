import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { AddEmployeePage } from '../pages/pim/AddEmployeePage.js';
import { PersonalDetailsPage } from '../pages/pim/PersonalDetailsPage.js';
import { EmployeeListPage } from '../pages/pim/EmployeeListPage.js';
import { EmployeeApi } from '../api/EmployeeApi.js';
import { createLogger } from '../utils/logger.js';

const log = createLogger('EmployeeCleanup');

/**
 * Extends Playwright's `test` with ready-made page objects, so specs ask for
 * `loginPage` or `dashboardPage` instead of constructing them by hand.
 */
export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  addEmployeePage: async ({ page }, use) => {
    await use(new AddEmployeePage(page));
  },
  personalDetailsPage: async ({ page }, use) => {
    await use(new PersonalDetailsPage(page));
  },
  employeeListPage: async ({ page }, use) => {
    await use(new EmployeeListPage(page));
  },

  /**
   * Tracks employees a test creates and deletes any that still exist when the
   * test ends (for example after a failure midway), so the shared demo site is
   * not left with stray records. A test that deletes the employee through the
   * UI calls `untrack` so the cleanup is skipped.
   */
  employeeCleanup: async ({ page }, use) => {
    const tracked = new Set();
    await use({
      track: (empNumber) => tracked.add(empNumber),
      untrack: (empNumber) => tracked.delete(empNumber),
    });
    if (tracked.size === 0) {
      return;
    }
    const response = await new EmployeeApi(page.request).deleteEmployees([...tracked]);
    if (!response.ok()) {
      log.warn('Cleanup could not delete employees', {
        empNumbers: [...tracked],
        status: response.status(),
      });
    }
  },
});

export { expect };
