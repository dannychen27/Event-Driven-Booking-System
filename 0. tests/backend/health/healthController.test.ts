import { HealthController } from '../../../4. backend/src/health/health.controller';

describe('HealthController', () => {
  it('returns a successful liveness response', () => {
    const controller = new HealthController();

    expect(controller.check()).toEqual({ status: 'ok' });
  });
});
