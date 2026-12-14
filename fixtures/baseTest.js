import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { AddEmployeePage } from '../pages/pim/AddEmployeePage.js';
import { PersonalDetailsPage } from '../pages/pim/PersonalDetailsPage.js';
import { EmployeeListPage } from '../pages/pim/EmployeeListPage.js';
import { EmployeeApi } from '../api/EmployeeApi.js';
import { createLogger } from '../utils/logger.js';

const log = createLogger('EmployeeCleanup');

/** Playwright `test` extended with ready-made page object fixtures. */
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

  /** Deletes tracked employees still left when the test ends; `untrack` skips cleanup. */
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
