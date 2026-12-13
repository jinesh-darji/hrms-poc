const allure = require('allure-js-commons');
const { test } = require('../../fixtures/baseTest');

test.describe('Authentication', () => {
  // This test exercises the login form itself, so start without the saved session.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('Admin can log in with valid credentials', async ({ loginPage, dashboardPage }) => {
    await allure.epic('HRMS');
    await allure.feature('Authentication');
    await allure.story('Valid login');
    await allure.severity(allure.Severity.BLOCKER);

    await loginPage.open();
    await loginPage.loginAsAdmin();
    await dashboardPage.expectLoaded();
  });
});
