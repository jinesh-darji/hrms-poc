/**
 * Allure groups failed tests into these categories on the Categories tab,
 * so a reader can tell a real defect from an environment problem at a glance.
 * The first matching category wins. Allure matches each regex against the
 * whole message, hence the leading `(?s).*`.
 */
module.exports = [
  {
    name: 'Demo site unavailable or slow (timeouts, network errors)',
    matchedStatuses: ['failed', 'broken'],
    messageRegex:
      '(?s).*(Test timeout of \\d+ms exceeded|Timeout \\d+ms exceeded|net::ERR_|ECONNRESET|ETIMEDOUT).*',
  },
  {
    name: 'Employee changed by another demo-site user',
    matchedStatuses: ['failed'],
    messageRegex: '(?s).*Expected: "\\(1\\) Record Found".*Received: "No Records Found".*',
  },
  {
    name: 'Assertion failures (possible product defects)',
    matchedStatuses: ['failed'],
    messageRegex: '(?s).*expect\\(.*',
  },
  {
    // Playwright reports thrown errors as "failed", so this catches what is left.
    name: 'Test code or setup errors',
    matchedStatuses: ['failed', 'broken'],
  },
];
