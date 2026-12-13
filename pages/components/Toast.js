const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');

/** OrangeHRM's toast notifications, e.g. "Successfully Saved" or "No Records Found". */
class Toast extends BasePage {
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
      await expect(toast).toBeVisible();
      await expect(toast).toHaveClass(new RegExp(`oxd-toast--${type}`));
    });
  }
}

module.exports = { Toast };
