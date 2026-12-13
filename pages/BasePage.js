import { test } from '@playwright/test';
import { createLogger } from '../utils/logger.js';

/**
 * Shared behaviour for every page object: a scoped logger and a `step`
 * helper that wraps an action in `test.step`, so each page action shows up
 * as a named step in the Allure report and in the JSON log.
 */
export class BasePage {
  constructor(page) {
    this.page = page;
    this.log = createLogger(this.constructor.name);
  }

  /**
   * OrangeHRM inputs are not linked to their labels for accessibility, so
   * find the input inside the form group whose label text matches exactly.
   */
  inputByLabel(labelText) {
    return this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('label', { hasText: new RegExp(`^${labelText}$`) }) })
      .locator('input');
  }

  // UI actions, each reported as its own named step. Masked values (passwords)
  // are never shown in the report or the log.
  async enterText(fieldName, input, value, { masked = false } = {}) {
    const shown = masked ? '********' : value;
    await this.step(`Entered "${shown}" in the "${fieldName}" field`, () => input.fill(value));
  }

  async clickButton(buttonName, button) {
    await this.step(`Clicked on the "${buttonName}" button`, () => button.click());
  }

  async clickLink(linkName, link) {
    await this.step(`Clicked on the "${linkName}" link`, () => link.click());
  }

  async clickRadio(optionName, radioLabel) {
    await this.step(`Clicked on the "${optionName}" radio button`, () => radioLabel.click());
  }

  /** For anything that is not a button, link or radio, e.g. an icon or a table row. */
  async clickOn(description, element) {
    await this.step(`Clicked on ${description}`, () => element.click());
  }

  async step(title, body) {
    return test.step(
      title,
      async () => {
        this.log.info(title);
        return body();
      },
      { box: true },
    );
  }
}
