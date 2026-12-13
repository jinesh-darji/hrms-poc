const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const config = require('../utils/config');

class LoginPage extends BasePage {
  static PATH = '/web/index.php/auth/login';

  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Login' });
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorAlert = page.getByRole('alert');
    this.requiredFieldMessages = page.locator('.oxd-input-field-error-message');
  }

  async open() {
    await this.step('Open the login page', async () => {
      await this.page.goto(LoginPage.PATH);
      await expect(this.heading).toBeVisible();
    });
  }

  async login(username, password) {
    await this.step(`Log in as "${username}"`, async () => {
      await this.usernameInput.fill(username);
      await this.passwordInput.fill(password);
      await this.loginButton.click();
    });
  }

  async loginAsAdmin() {
    await this.login(config.admin.username, config.admin.password);
  }

  async expectErrorAlert(message) {
    await this.step(`Verify login error "${message}"`, async () => {
      await expect(this.errorAlert).toHaveText(message);
      await expect(this.page).toHaveURL(new RegExp(`${LoginPage.PATH}$`));
    });
  }

  async expectRequiredFieldErrors(fieldCount) {
    await this.step(`Verify ${fieldCount} required-field messages`, async () => {
      await expect(this.requiredFieldMessages).toHaveText(Array(fieldCount).fill('Required'));
    });
  }
}

module.exports = { LoginPage };
