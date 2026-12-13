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
}

module.exports = { LoginPage };
