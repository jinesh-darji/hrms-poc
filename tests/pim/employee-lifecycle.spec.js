const allure = require('allure-js-commons');
const { test, expect } = require('../../fixtures/baseTest');
const { buildEmployee, buildEmployeeUpdate } = require('../../test-data/employeeFactory');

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
    const update = buildEmployeeUpdate();
    await allure.attachment(
      'Employee test data',
      JSON.stringify({ created: employee, update }, null, 2),
      'application/json',
    );
    let employeeId;
    let empNumber;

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

    const updatedEmployee = { ...employee, ...update, employeeId };

    await test.step('4. Update employee details', async () => {
      await employeeListPage.openEmployee(employeeId);
      await personalDetailsPage.waitForEmployee(employeeId);
      await personalDetailsPage.updateName(update);
    });

    await test.step('5. Verify update', async () => {
      await personalDetailsPage.reload();
      await personalDetailsPage.expectEmployeeDetails(updatedEmployee);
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
      await employeeListPage.searchByEmployeeId(employeeId);
      await employeeListPage.expectNoRecords(employeeId);
    });
  });
});
