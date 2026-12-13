const allure = require('allure-js-commons');
const { test } = require('../../fixtures/baseTest');
const config = require('../../utils/config');

test.describe('Authentication', () => {
  // These tests exercise the login form itself, so start without the saved session.
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ loginPage }) => {
    await allure.epic('HRMS');
    await allure.feature('Authentication');
    await loginPage.open();
  });

  test('Admin can log in with valid credentials', async ({ loginPage, dashboardPage }) => {
    await allure.story('Valid login');
    await allure.severity(allure.Severity.BLOCKER);

    await loginPage.loginAsAdmin();
    await dashboardPage.expectLoaded();
  });

  test('Login is rejected with an invalid password', async ({ loginPage }) => {
    await allure.story('Invalid login');
    await allure.severity(allure.Severity.CRITICAL);

    await loginPage.login(config.admin.username, `invalid-${Date.now()}`);
    await loginPage.expectErrorAlert('Invalid credentials');
  });

  test('Login requires both username and password', async ({ loginPage }) => {
    await allure.story('Required fields');
    await allure.severity(allure.Severity.NORMAL);

    await loginPage.login('', '');
    await loginPage.expectRequiredFieldErrors(2);
  });
});
