const { faker } = require('@faker-js/faker');

// OrangeHRM limits each name field to 30 characters.
const MAX_NAME_LENGTH = 30;

function cleanName(value) {
  return value.replace(/[^A-Za-z]/g, '').slice(0, MAX_NAME_LENGTH);
}

/**
 * A short, run-unique tag (base-36 timestamp plus random letters) appended to
 * the last name, so records created on the shared demo site never collide.
 */
function uniqueTag() {
  return `${Date.now().toString(36)}${faker.string.alpha({ length: 3, casing: 'lower' })}`;
}

/**
 * Builds a new employee with random, unique names. The Employee ID is not
 * part of the test data: OrangeHRM generates it and the test reads it.
 */
function buildEmployee(overrides = {}) {
  const tag = uniqueTag();
  return {
    firstName: cleanName(faker.person.firstName()),
    middleName: cleanName(faker.person.middleName()),
    lastName: `${cleanName(faker.person.lastName())}Qa${tag}`.slice(0, MAX_NAME_LENGTH),
    ...overrides,
  };
}

/**
 * Builds new values for the name fields an update changes. The "Upd" marker
 * and a fresh unique tag guarantee they differ from the original values.
 */
function buildEmployeeUpdate() {
  const tag = uniqueTag();
  return {
    middleName: `${cleanName(faker.person.middleName())}Upd`.slice(0, MAX_NAME_LENGTH),
    lastName: `${cleanName(faker.person.lastName())}Upd${tag}`.slice(0, MAX_NAME_LENGTH),
  };
}

module.exports = { buildEmployee, buildEmployeeUpdate };
