import { expect } from '@playwright/test';
import { BasePage } from '../BasePage.js';

/** OrangeHRM's toast notifications, e.g. "Successfully Saved" or "No Records Found". */
export class Toast extends BasePage {
  constructor(page) {
    super(page);
    this.toasts = page.locator('.oxd-toast');
  }

  async expectSuccess(message) {
    await this.expectToast('success', message);
  }

  async expectInfo(message) {
    await this.expectToast('info', message);
  }

  async expectToast(type, message) {
    await this.step(`Verify ${type} toast "${message}"`, async () => {
      const toast = this.toasts.filter({ hasText: message });
      await expect(toast, `Toast "${message}" is shown`).toBeVisible();
      await expect(toast, `Toast "${message}" is of type "${type}"`).toHaveClass(
        new RegExp(`oxd-toast--${type}`),
      );
    });
  }
}
