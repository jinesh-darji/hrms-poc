const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');

/** OrangeHRM's "Are you Sure?" confirmation dialog shown before deleting. */
class ConfirmDialog extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.getByText('Are you Sure?', { exact: true });
    this.confirmDeleteButton = page.getByRole('button', { name: 'Yes, Delete' });
  }

  async confirmDelete() {
    await this.step('Confirm deletion in the "Are you Sure?" dialog', async () => {
      await expect(this.title).toBeVisible();
      await this.confirmDeleteButton.click();
      await expect(this.title).toBeHidden();
    });
  }
}

module.exports = { ConfirmDialog };
