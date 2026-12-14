import { createLogger } from '../utils/logger.js';

const EMPLOYEES_ENDPOINT = '/web/index.php/api/v2/pim/employees';

/** OrangeHRM PIM API client (Admin session), used only for test-data cleanup. */
export class EmployeeApi {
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
