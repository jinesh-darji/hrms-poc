const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');
const { Toast } = require('../components/Toast');

class PersonalDetailsPage extends BasePage {
  constructor(page) {
    super(page);
    this.toast = new Toast(page);
    this.heading = page.getByRole('heading', { name: 'Personal Details' });
    this.employeeNameHeader = page.locator('.orangehrm-edit-employee-name h6');
    this.formLoader = page.locator('.oxd-form-loader');
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.employeeIdInput = this.inputByLabel('Employee Id');
    // The page has more than one form; save only the one holding the name fields.
    this.personalDetailsForm = page.locator('form').filter({ has: this.lastNameInput });
    this.saveButton = this.personalDetailsForm.getByRole('button', { name: 'Save' });
  }

  /**
   * Waits until the form shows this employee's saved data. The form loads
   * asynchronously; typing before it has loaded would be overwritten.
   */
  async waitForEmployee(employeeId) {
    await this.step(`Wait for Personal Details of Employee ID ${employeeId}`, async () => {
      await expect(this.heading).toBeVisible();
      await expect(this.employeeIdInput).toHaveValue(employeeId);
      await expect(this.formLoader).toBeHidden();
    });
  }

  async updateName({ middleName, lastName }) {
    await this.step(
      `Update middle name to "${middleName}" and last name to "${lastName}"`,
      async () => {
        await this.middleNameInput.fill(middleName);
        await this.lastNameInput.fill(lastName);
        await this.saveButton.click();
        await this.toast.expectSuccess('Successfully Updated');
      },
    );
  }

  async reload() {
    await this.step('Reload Personal Details from the server', async () => {
      await this.page.reload();
    });
  }

  async expectEmployeeDetails({ firstName, middleName, lastName, employeeId }) {
    await this.step(`Verify Personal Details of Employee ID ${employeeId}`, async () => {
      await this.waitForEmployee(employeeId);
      await expect(this.employeeNameHeader).toHaveText(`${firstName} ${lastName}`);
      await expect(this.firstNameInput).toHaveValue(firstName);
      await expect(this.middleNameInput).toHaveValue(middleName);
      await expect(this.lastNameInput).toHaveValue(lastName);
    });
  }
}

module.exports = { PersonalDetailsPage };
