import { expect } from '@playwright/test';
import { BasePage } from '../BasePage.js';
import { Toast } from '../components/Toast.js';
import { Dropdown } from '../components/Dropdown.js';
import { formatDate } from '../../utils/dateFormat.js';

export class PersonalDetailsPage extends BasePage {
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
    this.driverLicenseInput = this.inputByLabel("Driver's License Number");
    this.licenseExpiryInput = this.inputByLabel('License Expiry Date');
    this.dateOfBirthInput = this.inputByLabel('Date of Birth');
    this.nationalityDropdown = new Dropdown(page, 'Nationality');
    this.maritalStatusDropdown = new Dropdown(page, 'Marital Status');
  }

  genderRadio(gender) {
    return this.personalDetailsForm.getByLabel(gender, { exact: true });
  }

  /** The site's date pattern (e.g. "yyyy-dd-mm"), shown as the date inputs' placeholder. */
  async readDatePattern() {
    await expect(this.dateOfBirthInput).toHaveAttribute('placeholder', /yyyy/);
    return this.dateOfBirthInput.getAttribute('placeholder');
  }

  async readNationalityOptions() {
    return this.nationalityDropdown.readOptions();
  }

  /** Updates first and last name and the Personal Details fields, then saves. */
  async updateEmployee({ firstName, lastName, personalDetails }) {
    await this.step(
      `Update employee to "${firstName} ${lastName}" with personal details`,
      async () => {
        const datePattern = await this.readDatePattern();
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.driverLicenseInput.fill(personalDetails.driverLicenseNumber);
        await this.licenseExpiryInput.fill(
          formatDate(personalDetails.licenseExpiryDate, datePattern),
        );
        await this.dateOfBirthInput.fill(formatDate(personalDetails.dateOfBirth, datePattern));
        await this.nationalityDropdown.choose(personalDetails.nationality);
        await this.maritalStatusDropdown.choose(personalDetails.maritalStatus);
        await this.personalDetailsForm.getByText(personalDetails.gender, { exact: true }).click();
        await expect(this.genderRadio(personalDetails.gender)).toBeChecked();
        await this.saveButton.click();
        await this.toast.expectSuccess('Successfully Updated');
      },
    );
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

  async expectPersonalDetails(personalDetails) {
    await this.step('Verify the saved personal details', async () => {
      const datePattern = await this.readDatePattern();
      await expect(this.driverLicenseInput).toHaveValue(personalDetails.driverLicenseNumber);
      await expect(this.licenseExpiryInput).toHaveValue(
        formatDate(personalDetails.licenseExpiryDate, datePattern),
      );
      await expect(this.dateOfBirthInput).toHaveValue(
        formatDate(personalDetails.dateOfBirth, datePattern),
      );
      await expect(this.nationalityDropdown.selectedText).toHaveText(personalDetails.nationality);
      await expect(this.maritalStatusDropdown.selectedText).toHaveText(
        personalDetails.maritalStatus,
      );
      await expect(this.genderRadio(personalDetails.gender)).toBeChecked();
    });
  }
}
