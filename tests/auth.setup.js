const { test: setup } = require('../fixtures/baseTest');
const config = require('../utils/config');

setup('authenticate as Admin and save the session', async ({ page, loginPage, dashboardPage }) => {
  await loginPage.open();
  await loginPage.loginAsAdmin();
  await dashboardPage.expectLoaded();
  await page.context().storageState({ path: config.adminAuthFile });
});
