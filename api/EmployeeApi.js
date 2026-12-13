const { createLogger } = require('../utils/logger');

const EMPLOYEES_ENDPOINT = '/web/index.php/api/v2/pim/employees';

/**
 * Thin wrapper over OrangeHRM's PIM REST API. It reuses the browser
 * context's request client, so calls carry the logged-in Admin session.
 * Used only for test-data cleanup; the scenario itself is driven via the UI.
 */
class EmployeeApi {
  constructor(request) {
    this.request = request;
    this.log = createLogger('EmployeeApi');
  }

  async deleteEmployees(empNumbers) {
    const response = await this.request.delete(EMPLOYEES_ENDPOINT, {
      data: { ids: empNumbers },
    });
    this.log.info('Delete employees via API', { empNumbers, status: response.status() });
    return response;
  }
}

module.exports = { EmployeeApi };
