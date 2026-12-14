import { faker } from '@faker-js/faker';

// OrangeHRM limits each name field to 30 characters.
const MAX_NAME_LENGTH = 30;

function cleanName(value) {
  return value.replace(/[^A-Za-z]/g, '').slice(0, MAX_NAME_LENGTH);
}

/** Run-unique tag appended to last names so records never collide. */
function uniqueTag() {
  return `${Date.now().toString(36)}${faker.string.alpha({ length: 3, casing: 'lower' })}`;
}

/** Builds a new employee with random, unique names (OrangeHRM generates the ID). */
export function buildEmployee(overrides = {}) {
  const tag = uniqueTag();
  return {
    firstName: cleanName(faker.person.firstName()),
    middleName: cleanName(faker.person.middleName()),
    lastName: `${cleanName(faker.person.lastName())}Qa${tag}`.slice(0, MAX_NAME_LENGTH),
    ...overrides,
  };
}

// Fixed by OrangeHRM itself (not configurable by an admin).
const MARITAL_STATUSES = ['Single', 'Married', 'Other'];
const GENDERS = ['Male', 'Female'];

/** Builds update values with names guaranteed to differ; nationality is picked in the form. */
export function buildEmployeeUpdate() {
  const tag = uniqueTag();
  return {
    firstName: `${cleanName(faker.person.firstName())}Upd`.slice(0, MAX_NAME_LENGTH),
    lastName: `${cleanName(faker.person.lastName())}Upd${tag}`.slice(0, MAX_NAME_LENGTH),
    personalDetails: {
      driverLicenseNumber: faker.string.alphanumeric({ length: 10, casing: 'upper' }),
      licenseExpiryDate: faker.date.future({ years: 5 }),
      maritalStatus: faker.helpers.arrayElement(MARITAL_STATUSES),
      dateOfBirth: faker.date.birthdate({ mode: 'age', min: 21, max: 60 }),
      gender: faker.helpers.arrayElement(GENDERS),
    },
  };
}

/** Picks a random nationality from the options the dropdown shows. */
export function pickNationality(options) {
  return faker.helpers.arrayElement(options);
}
