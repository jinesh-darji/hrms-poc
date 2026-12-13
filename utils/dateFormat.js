/**
 * Formats a date using an OrangeHRM date pattern such as "yyyy-dd-mm" or
 * "yyyy-mm-dd". The pattern is read from the date input's placeholder at run
 * time, because an admin can change the date format on the demo site.
 * UTC parts are used so the result does not depend on the machine's time zone.
 */
export function formatDate(date, pattern) {
  for (const token of ['yyyy', 'mm', 'dd']) {
    if (!pattern.includes(token)) {
      throw new Error(`Unsupported date pattern "${pattern}": missing "${token}"`);
    }
  }
  const pad = (value) => String(value).padStart(2, '0');
  return pattern
    .replace('yyyy', String(date.getUTCFullYear()))
    .replace('mm', pad(date.getUTCMonth() + 1))
    .replace('dd', pad(date.getUTCDate()));
}
