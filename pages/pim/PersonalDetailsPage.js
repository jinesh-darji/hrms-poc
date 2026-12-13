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
    await expect(
      this.dateOfBirthInput,
      'Date of Birth shows its date format as a placeholder',
    ).toHaveAttribute('placeholder', /yyyy/);
    return this.dateOfBirthInput.getAttribute('placeholder');
  }

  /**
   * Updates first and last name and the Personal Details fields, then saves.
   * Nationality is chosen with `pickNationality` from the options the
   * dropdown shows; the chosen value is returned.
   */
  async updateEmployee({ firstName, lastName, personalDetails }, { pickNationality }) {
    return this.step(
      `Update employee to "${firstName} ${lastName}" with personal details`,
      async () => {
        const datePattern = await this.readDatePattern();
        const { gender } = personalDetails;
        await this.enterText('First Name', this.firstNameInput, firstName);
        await this.enterText('Last Name', this.lastNameInput, lastName);
        await this.enterText(
          "Driver's License Number",
          this.driverLicenseInput,
          personalDetails.driverLicenseNumber,
        );
        await this.enterText(
          'License Expiry Date',
          this.licenseExpiryInput,
          formatDate(personalDetails.licenseExpiryDate, datePattern),
        );
        await this.enterText(
          'Date of Birth',
          this.dateOfBirthInput,
          formatDate(personalDetails.dateOfBirth, datePattern),
        );
        const nationality = await this.nationalityDropdown.chooseFrom(pickNationality);
        await this.maritalStatusDropdown.choose(personalDetails.maritalStatus);
        // The radio input itself is hidden; its visible label is what a user clicks.
        await this.clickRadio(gender, this.personalDetailsForm.getByText(gender, { exact: true }));
        await expect(this.genderRadio(gender), `Gender "${gender}" is selected`).toBeChecked();
        await this.clickButton('Save', this.saveButton);
        await this.toast.expectSuccess('Successfully Updated');
        return nationality;
      },
    );
  }

  /**
   * Waits until the form shows this employee's saved data. The form loads
   * asynchronously; typing before it has loaded would be overwritten.
   */
  async waitForEmployee(employeeId) {
    await this.step(`Wait for Personal Details of Employee ID ${employeeId}`, async () => {
      await expect(this.heading, 'Personal Details heading is shown').toBeVisible();
      await expect(this.employeeIdInput, `Employee Id is "${employeeId}"`).toHaveValue(employeeId);
      await expect(this.formLoader, 'Personal Details form has finished loading').toBeHidden();
    });
  }

  async reload() {
    await this.step('Reload Personal Details from the server', async () => {
      await this.page.reload();
    });
  }

  async expectEmployeeDetails({ firstName, middleName, lastName, employeeId }) {
    await this.step(`Verify Personal Details of Employee ID ${employeeId}`, async () => {
      await this.waitForEmployee(employeeId);
      await expect(
        this.employeeNameHeader,
        `Page header shows "${firstName} ${lastName}"`,
      ).toHaveText(`${firstName} ${lastName}`);
      await expect(this.firstNameInput, `First Name is "${firstName}"`).toHaveValue(firstName);
      await expect(this.middleNameInput, `Middle Name is "${middleName}"`).toHaveValue(middleName);
      await expect(this.lastNameInput, `Last Name is "${lastName}"`).toHaveValue(lastName);
    });
  }

  async expectPersonalDetails(personalDetails) {
    await this.step('Verify the saved personal details', async () => {
      const datePattern = await this.readDatePattern();
      const { driverLicenseNumber, nationality, maritalStatus, gender } = personalDetails;
      const licenseExpiry = formatDate(personalDetails.licenseExpiryDate, datePattern);
      const dateOfBirth = formatDate(personalDetails.dateOfBirth, datePattern);
      await expect(
        this.driverLicenseInput,
        `Driver's License Number is "${driverLicenseNumber}"`,
      ).toHaveValue(driverLicenseNumber);
      await expect(
        this.licenseExpiryInput,
        `License Expiry Date is "${licenseExpiry}"`,
      ).toHaveValue(licenseExpiry);
      await expect(this.dateOfBirthInput, `Date of Birth is "${dateOfBirth}"`).toHaveValue(
        dateOfBirth,
      );
      await expect(
        this.nationalityDropdown.selectedText,
        `Nationality is "${nationality}"`,
      ).toHaveText(nationality);
      await expect(
        this.maritalStatusDropdown.selectedText,
        `Marital Status is "${maritalStatus}"`,
      ).toHaveText(maritalStatus);
      await expect(this.genderRadio(gender), `Gender "${gender}" is selected`).toBeChecked();
    });
  }
}
