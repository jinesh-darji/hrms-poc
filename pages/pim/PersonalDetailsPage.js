const { expect } = require('@playwright/test');
const { BasePage } = require('../BasePage');

class PersonalDetailsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Personal Details' });
    this.employeeNameHeader = page.locator('.orangehrm-edit-employee-name h6');
    this.formLoader = page.locator('.oxd-form-loader');
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.employeeIdInput = this.inputByLabel('Employee Id');
  }

  async expectEmployeeDetails({ firstName, middleName, lastName, employeeId }) {
    await this.step(`Verify Personal Details of Employee ID ${employeeId}`, async () => {
      await expect(this.heading).toBeVisible();
      await expect(this.formLoader).toBeHidden();
      await expect(this.employeeNameHeader).toHaveText(`${firstName} ${lastName}`);
      await expect(this.firstNameInput).toHaveValue(firstName);
      await expect(this.middleNameInput).toHaveValue(middleName);
      await expect(this.lastNameInput).toHaveValue(lastName);
      await expect(this.employeeIdInput).toHaveValue(employeeId);
    });
  }
}

module.exports = { PersonalDetailsPage };
