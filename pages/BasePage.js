import { test } from '@playwright/test';
import { createLogger } from '../utils/logger.js';

/** Base page object: scoped logger and `step` helper that reports each action. */
export class BasePage {
  constructor(page) {
    this.page = page;
    this.log = createLogger(this.constructor.name);
  }

  /** Finds an input by its form group's label (OrangeHRM labels aren't linked). */
  inputByLabel(labelText) {
    return this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('label', { hasText: new RegExp(`^${labelText}$`) }) })
      .locator('input');
  }

  // UI actions reported as named steps; masked values are never logged.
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
