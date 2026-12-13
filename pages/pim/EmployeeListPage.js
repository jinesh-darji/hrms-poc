import { expect } from '@playwright/test';
import { BasePage } from '../BasePage.js';
import { SideMenu } from '../components/SideMenu.js';
import { Toast } from '../components/Toast.js';
import { ConfirmDialog } from '../components/ConfirmDialog.js';

const EMPLOYEES_API = '/api/v2/pim/employees';

export class EmployeeListPage extends BasePage {
  constructor(page) {
    super(page);
    this.sideMenu = new SideMenu(page);
    this.toast = new Toast(page);
    this.confirmDialog = new ConfirmDialog(page);
    this.employeeListTab = page.getByRole('link', { name: 'Employee List' });
    this.heading = page.getByRole('heading', { name: 'Employee Information' });
    this.employeeIdInput = this.inputByLabel('Employee Id');
    this.employeeNameInput = this.inputByLabel('Employee Name');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.tableLoader = page.locator('.oxd-table-loader');
    this.columnHeaders = page.getByRole('columnheader');
    this.resultRows = page.locator('.oxd-table-body').getByRole('row');
    this.recordCount = page.locator('.orangehrm-horizontal-padding .oxd-text--span');
  }

  async open() {
    await this.step('Open PIM > Employee List', async () => {
      await this.sideMenu.openModule('PIM');
      await this.clickLink('Employee List', this.employeeListTab);
      await expect(this.heading, 'Employee Information heading is shown').toBeVisible();
      // The page loads the full employee list on open. Let that finish first,
      // otherwise its late response can overwrite the results of a search.
      await expect(this.recordCount, 'Initial employee list has loaded').toHaveText(
        /Records? Found/,
      );
      await expect(this.tableLoader, 'Results table has finished loading').toBeHidden();
    });
  }

  /**
   * Searches by Employee ID and, optionally, employee name. The name is typed
   * without picking a suggestion, so it filters by text, which still works
   * after the employee is deleted.
   */
  async searchByEmployeeId(employeeId, { name } = {}) {
    const title = name
      ? `Search employees by Employee ID ${employeeId} and name "${name}"`
      : `Search employees by Employee ID ${employeeId}`;
    await this.step(title, async () => {
      if (name) {
        await this.enterText('Employee Name', this.employeeNameInput, name);
      }
      await this.enterText('Employee Id', this.employeeIdInput, employeeId);
      // Wait for the list API response to this search (its query carries the
      // Employee ID), not a fixed delay and not some other list request.
      const searchResponse = this.page.waitForResponse((response) => {
        const url = new URL(response.url());
        return (
          url.pathname.endsWith(EMPLOYEES_API) &&
          response.request().method() === 'GET' &&
          [...url.searchParams.values()].includes(employeeId)
        );
      });
      await this.clickButton('Search', this.searchButton);
      expect((await searchResponse).ok(), 'Employee search request should succeed').toBe(true);
      await expect(this.tableLoader, 'Search results have finished loading').toBeHidden();
    });
  }

  /** Cell of `row` under the column titled `columnName`, located by header position. */
  async cellInColumn(row, columnName) {
    const headers = await this.columnHeaders.allInnerTexts();
    const index = headers.findIndex((header) => header.trim() === columnName);
    // A lookup, not a scenario check, so it throws instead of adding a report step.
    if (index === -1) {
      throw new Error(
        `Column "${columnName}" not found in the results table. Columns: ${headers.join(' | ')}`,
      );
    }
    return row.getByRole('cell').nth(index);
  }

  resultRowFor(employeeId) {
    return this.resultRows.filter({
      has: this.page.getByRole('cell', { name: employeeId, exact: true }),
    });
  }

  /** Opens the employee's Personal Details from a search result row. */
  async openEmployee(employeeId) {
    await this.step(`Open Employee ID ${employeeId} from the results`, async () => {
      await this.clickOn(
        `the result row for Employee ID ${employeeId}`,
        this.resultRowFor(employeeId),
      );
      await expect(this.page, 'Personal Details page is opened').toHaveURL(
        /\/pim\/viewPersonalDetails\/empNumber\/\d+$/,
      );
    });
  }

  /** Deletes the employee with the trash icon on its result row. */
  async deleteEmployee(employeeId) {
    await this.step(`Delete Employee ID ${employeeId} from the results`, async () => {
      await this.clickOn(
        `the trash icon for Employee ID ${employeeId}`,
        this.resultRowFor(employeeId)
          .getByRole('button')
          .filter({ has: this.page.locator('i.bi-trash') }),
      );
      await this.confirmDialog.confirmDelete();
      await this.toast.expectSuccess('Successfully Deleted');
    });
  }

  async expectNoRecords(employeeId) {
    await this.step(`Verify no records are found for Employee ID ${employeeId}`, async () => {
      await this.toast.expectInfo('No Records Found');
      await expect(this.recordCount, 'Record count shows "No Records Found"').toHaveText(
        'No Records Found',
      );
      await expect(this.resultRows, 'Results table has no rows').toHaveCount(0);
    });
  }

  async expectCell(row, columnName, expectedText) {
    const cell = await this.cellInColumn(row, columnName);
    await expect(cell, `"${columnName}" column shows "${expectedText}"`).toHaveText(expectedText);
  }

  async expectSingleResult({ employeeId, firstName, middleName, lastName }) {
    await this.step(`Verify exactly one result for Employee ID ${employeeId}`, async () => {
      await expect(this.recordCount, 'Record count shows "(1) Record Found"').toHaveText(
        '(1) Record Found',
      );
      await expect(this.resultRows, 'Results table has exactly 1 row').toHaveCount(1);
      const row = this.resultRows.first();
      await this.expectCell(row, 'Id', employeeId);
      await this.expectCell(row, 'First (& Middle) Name', `${firstName} ${middleName}`);
      await this.expectCell(row, 'Last Name', lastName);
    });
  }
}
