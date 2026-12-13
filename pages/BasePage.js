const { test } = require('@playwright/test');
const { createLogger } = require('../utils/logger');

/**
 * Shared behaviour for every page object: a scoped logger and a `step`
 * helper that wraps an action in `test.step`, so each page action shows up
 * as a named step in the Allure report and in the JSON log.
 */
class BasePage {
  constructor(page) {
    this.page = page;
    this.log = createLogger(this.constructor.name);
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

module.exports = { BasePage };
