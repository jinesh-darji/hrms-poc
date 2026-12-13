import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';
import config from '../utils/config.js';

export class LoginPage extends BasePage {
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
      await expect(this.heading, 'Login heading is shown').toBeVisible();
    });
  }

  async login(username, password) {
    await this.step(`Log in as "${username}"`, async () => {
      await this.enterText('Username', this.usernameInput, username);
      await this.enterText('Password', this.passwordInput, password, { masked: true });
      await this.clickButton('Login', this.loginButton);
    });
  }

  async loginAsAdmin() {
    await this.login(config.admin.username, config.admin.password);
  }
}
