import * as allure from 'allure-js-commons';
import { test, expect } from '../../fixtures/baseTest.js';
import {
  buildEmployee,
  buildEmployeeUpdate,
  pickNationality,
} from '../../test-data/employeeFactory.js';
import { attachTable } from '../../utils/allureTable.js';
import { formatDate } from '../../utils/dateFormat.js';

test.describe('HRMS Employee Lifecycle', () => {
  test('Admin creates, searches, updates and deletes an employee record', async ({
    dashboardPage,
    addEmployeePage,
    personalDetailsPage,
    employeeListPage,
    employeeCleanup,
  }) => {
    await allure.epic('HRMS');
    await allure.feature('Employee Lifecycle (PIM)');
    await allure.story('Create, search, update and delete an employee');
    await allure.severity(allure.Severity.CRITICAL);

    const employee = buildEmployee();
    let employeeId;
    let empNumber;
    let update;
    let updatedEmployee;
    let datePattern;

    // Attach the data in `finally`, so the report shows it even if a step fails.
    try {
      await test.step('1. Login as Admin', async () => {
        // The setup project logs in through the UI and saves the session;
        // here we confirm that session lands an Admin on the dashboard.
        await dashboardPage.open();
        await dashboardPage.expectLoaded();
      });

      await test.step('2. Create employee', async () => {
        await addEmployeePage.open();
        await addEmployeePage.fillEmployeeName(employee);
        employeeId = await addEmployeePage.readGeneratedEmployeeId();
        empNumber = await addEmployeePage.save();
        employeeCleanup.track(empNumber);
        await allure.parameter('Employee ID', employeeId);
      });

      await test.step('Validation 1: Employee ID is generated dynamically', async () => {
        expect(employeeId, 'Employee ID should be pre-filled by the application').not.toBe('');
        expect(employeeId, 'Employee ID should contain digits only').toMatch(/^\d+$/);
        await personalDetailsPage.expectEmployeeDetails({ ...employee, employeeId });
      });

      await test.step('3. Search employee', async () => {
        await employeeListPage.open();
        await employeeListPage.searchByEmployeeId(employeeId);
        await employeeListPage.expectSingleResult({ ...employee, employeeId });
      });

      await test.step('4. Update employee details', async () => {
        await employeeListPage.openEmployee(employeeId);
        await personalDetailsPage.waitForEmployee(employeeId);
        datePattern = await personalDetailsPage.readDatePattern();
        update = buildEmployeeUpdate();
        // Admins can edit the nationality list, so it is picked from the options
        // the dropdown shows while the form is filled in.
        update.personalDetails.nationality = await personalDetailsPage.updateEmployee(update, {
          pickNationality,
        });
        updatedEmployee = {
          ...employee,
          firstName: update.firstName,
          lastName: update.lastName,
          employeeId,
        };
      });

      await test.step('5. Verify update', async () => {
        await personalDetailsPage.reload();
        await personalDetailsPage.expectEmployeeDetails(updatedEmployee);
        await personalDetailsPage.expectPersonalDetails(update.personalDetails);
        await employeeListPage.open();
        await employeeListPage.searchByEmployeeId(employeeId);
        await employeeListPage.expectSingleResult(updatedEmployee);
      });

      await test.step('6. Delete employee', async () => {
        await employeeListPage.deleteEmployee(employeeId);
        // Deleted through the UI, so the API cleanup has nothing left to do.
        employeeCleanup.untrack(empNumber);
      });

      await test.step('7. Search after deletion (Validation 2: no records returned)', async () => {
        // Start from a freshly loaded list so the result comes from a new search.
        await employeeListPage.open();
        // Employee IDs are reused on the shared demo site: another user can
        // create someone new with our deleted ID. Adding our unique name to the
        // search makes "no records" mean our employee is gone.
        const { firstName, middleName, lastName } = updatedEmployee;
        await employeeListPage.searchByEmployeeId(employeeId, {
          name: `${firstName} ${middleName} ${lastName}`,
        });
        await employeeListPage.expectNoRecords(employeeId);
      });
    } finally {
      await attachTable(
        'Employee test data',
        ['Field', 'Created', 'Updated'],
        employeeDataRows({ employee, employeeId, update, datePattern }),
      );
    }
  });
});

/**
 * Rows of the "Employee test data" table. A value not used (yet) is "-":
 * personal details are not set when the employee is created, and nothing is
 * updated if the test fails before step 4. Dates are shown as typed in the form.
 */
function employeeDataRows({ employee, employeeId, update, datePattern }) {
  const notSet = '-';
  const id = employeeId ?? notSet;
  const details = update?.personalDetails ?? {};
  const date = (value) => (value ? formatDate(value, datePattern) : notSet);
  const dateField = (name) => (datePattern ? `${name} (${datePattern})` : name);
  return [
    ['Employee ID', id, update ? id : notSet],
    ['First Name', employee.firstName, update?.firstName ?? notSet],
    ['Middle Name', employee.middleName, update ? employee.middleName : notSet],
    ['Last Name', employee.lastName, update?.lastName ?? notSet],
    ["Driver's License Number", notSet, details.driverLicenseNumber ?? notSet],
    [dateField('License Expiry Date'), notSet, date(details.licenseExpiryDate)],
    ['Nationality', notSet, details.nationality ?? notSet],
    ['Marital Status', notSet, details.maritalStatus ?? notSet],
    [dateField('Date of Birth'), notSet, date(details.dateOfBirth)],
    ['Gender', notSet, details.gender ?? notSet],
  ];
}
