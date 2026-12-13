import { expect } from '@playwright/test';
import { BasePage } from '../BasePage.js';

const PLACEHOLDER_OPTION = '-- Select --';

/**
 * OrangeHRM's custom dropdown (not a native <select>), found by its label.
 * Clicking it opens a listbox of options rendered at the end of the page.
 */
export class Dropdown extends BasePage {
  constructor(page, label) {
    super(page);
    this.label = label;
    const group = page
      .locator('.oxd-input-group')
      .filter({ has: page.locator('label', { hasText: new RegExp(`^${label}$`) }) });
    this.trigger = group.locator('.oxd-select-text');
    this.selectedText = group.locator('.oxd-select-text-input');
    this.listbox = page.getByRole('listbox');
    this.options = this.listbox.getByRole('option');
  }

  /**
   * Opens the dropdown, lets `pick` choose one of the options it shows
   * (without the "-- Select --" placeholder), selects it and returns it.
   * For lists an admin can edit, so the choice always exists on the site.
   */
  async chooseFrom(pick) {
    return this.step(`Selected an option from the "${this.label}" dropdown`, async () => {
      await this.clickOn(`the "${this.label}" dropdown`, this.trigger);
      await expect(this.options.first(), `"${this.label}" options list is open`).toBeVisible();
      const options = (await this.options.allInnerTexts())
        .map((text) => text.trim())
        .filter((text) => text !== PLACEHOLDER_OPTION);
      const option = pick(options);
      await this.clickOn(
        `the "${option}" option`,
        this.listbox.getByRole('option', { name: option, exact: true }),
      );
      await expect(this.selectedText, `"${this.label}" shows "${option}"`).toHaveText(option);
      return option;
    });
  }

  async choose(option) {
    await this.step(`Selected "${option}" option from the "${this.label}" dropdown`, async () => {
      await this.clickOn(`the "${this.label}" dropdown`, this.trigger);
      await this.clickOn(
        `the "${option}" option`,
        this.listbox.getByRole('option', { name: option, exact: true }),
      );
      await expect(this.selectedText, `"${this.label}" shows "${option}"`).toHaveText(option);
    });
  }
}
