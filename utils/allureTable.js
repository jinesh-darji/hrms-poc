import * as allure from 'allure-js-commons';

/** Quotes a CSV cell when it contains a comma, quote or line break. */
function csvCell(value) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Attaches a table to the Allure report as CSV, which Allure shows as a
 * table: `header` is the first row, `rows` the rest.
 */
export async function attachTable(name, header, rows) {
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  await allure.attachment(name, csv, 'text/csv');
}
