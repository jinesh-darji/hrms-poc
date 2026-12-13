import { expect } from '@playwright/test';
import { BasePage } from '../BasePage.js';

/** OrangeHRM's "Are you Sure?" confirmation dialog shown before deleting. */
export class ConfirmDialog extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.getByText('Are you Sure?', { exact: true });
    this.confirmDeleteButton = page.getByRole('button', { name: 'Yes, Delete' });
  }

  async confirmDelete() {
    await this.step('Confirm deletion in the "Are you Sure?" dialog', async () => {
      await expect(this.title, 'Delete confirmation dialog is shown').toBeVisible();
      await this.clickButton('Yes, Delete', this.confirmDeleteButton);
      await expect(this.title, 'Delete confirmation dialog is closed').toBeHidden();
    });
  }
}
