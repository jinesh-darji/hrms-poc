/** Formats a date (in UTC) with an OrangeHRM pattern such as "yyyy-dd-mm". */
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
