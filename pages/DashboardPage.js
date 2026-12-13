import { expect } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class DashboardPage extends BasePage {
  static PATH = '/web/index.php/dashboard/index';

  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.loggedInUserName = page.locator('.oxd-userdropdown-name');
  }

  async open() {
    await this.step('Open the dashboard', async () => {
      await this.page.goto(DashboardPage.PATH);
    });
  }

  async expectLoaded() {
    await this.step('Verify the dashboard is displayed', async () => {
      await expect(this.page, 'URL is the Dashboard page').toHaveURL(
        new RegExp(`${DashboardPage.PATH}$`),
      );
      await expect(this.heading, 'Dashboard heading is shown').toBeVisible();
      await expect(this.loggedInUserName, 'Logged-in user name is shown in the top bar').toHaveText(
        /\S+/,
      );
    });
  }
}
