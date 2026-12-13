import { test as setup } from '../fixtures/baseTest.js';
import config from '../utils/config.js';

setup('authenticate as Admin and save the session', async ({ page, loginPage, dashboardPage }) => {
  await loginPage.open();
  await loginPage.loginAsAdmin();
  await dashboardPage.expectLoaded();
  await page.context().storageState({ path: config.adminAuthFile });
});
