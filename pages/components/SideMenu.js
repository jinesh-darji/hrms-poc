import { expect } from '@playwright/test';
import { BasePage } from '../BasePage.js';

export class SideMenu extends BasePage {
  constructor(page) {
    super(page);
    this.panel = page.locator('aside');
    this.moduleHeading = page.locator('.oxd-topbar-header-breadcrumb-module');
  }

  async openModule(moduleName) {
    await this.step(`Open the "${moduleName}" module from the side menu`, async () => {
      await this.panel.getByRole('link', { name: moduleName, exact: true }).click();
      await expect(this.moduleHeading, `Top bar shows module "${moduleName}"`).toHaveText(
        moduleName,
      );
    });
  }
}
