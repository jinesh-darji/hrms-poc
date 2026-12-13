import { expect } from '@playwright/test';
import { BasePage } from '../BasePage.js';
import { SideMenu } from '../components/SideMenu.js';
import { Toast } from '../components/Toast.js';

const PERSONAL_DETAILS_URL = /\/pim\/viewPersonalDetails\/empNumber\/(\d+)$/;

export class AddEmployeePage extends BasePage {
  constructor(page) {
    super(page);
    this.sideMenu = new SideMenu(page);
    this.toast = new Toast(page);
    this.addEmployeeTab = page.getByRole('link', { name: 'Add Employee' });
    this.heading = page.getByRole('heading', { name: 'Add Employee' });
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.employeeIdInput = this.inputByLabel('Employee Id');
    this.saveButton = page.getByRole('button', { name: 'Save' });
  }

  async open() {
    await this.step('Open PIM > Add Employee', async () => {
      await this.sideMenu.openModule('PIM');
      await this.clickLink('Add Employee', this.addEmployeeTab);
      await expect(this.heading, 'Add Employee heading is shown').toBeVisible();
    });
  }

  async fillEmployeeName({ firstName, middleName, lastName }) {
    await this.step(`Enter employee name "${firstName} ${middleName} ${lastName}"`, async () => {
      await this.enterText('First Name', this.firstNameInput, firstName);
      await this.enterText('Middle Name', this.middleNameInput, middleName);
      await this.enterText('Last Name', this.lastNameInput, lastName);
    });
  }

  /** Returns the Employee ID that OrangeHRM pre-fills on the form. */
  async readGeneratedEmployeeId() {
    return this.step('Read the generated Employee ID', async () => {
      await expect(this.employeeIdInput, 'Employee Id field is pre-filled').not.toHaveValue('');
      const employeeId = await this.employeeIdInput.inputValue();
      this.log.info('Generated Employee ID captured', { employeeId });
      return employeeId;
    });
  }

  /**
   * Saves the form and returns the internal `empNumber` from the Personal
   * Details URL the app redirects to. It is used for API cleanup.
   */
  async save() {
    return this.step('Save the new employee', async () => {
      await this.clickButton('Save', this.saveButton);
      await this.toast.expectSuccess('Successfully Saved');
      await expect(this.page, 'Saving opens the Personal Details page').toHaveURL(
        PERSONAL_DETAILS_URL,
      );
      const empNumber = Number(this.page.url().match(PERSONAL_DETAILS_URL)[1]);
      this.log.info('Employee saved', { empNumber });
      return empNumber;
    });
  }
}
