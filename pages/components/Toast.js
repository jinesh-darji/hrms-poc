const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');

/** OrangeHRM's toast notifications, e.g. "Successfully Saved". */
class Toast extends BasePage {
  constructor(page) {
    super(page);
    this.toasts = page.locator('.oxd-toast');
  }

  async expectSuccess(message) {
    await this.step(`Verify success toast "${message}"`, async () => {
      const toast = this.toasts.filter({ hasText: message });
      await expect(toast).toBeVisible();
      await expect(toast).toHaveClass(/oxd-toast--success/);
    });
  }
}

module.exports = { Toast };
