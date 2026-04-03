import { describe, it } from 'node:test';
import assert from 'node:assert';
import { HealthCheck } from '../../src/infra/health_check.js';

describe('HealthCheck', () => {
  it('should report healthy when all checks pass', async () => {
    const hc = new HealthCheck();

    hc.register('db', async () => true);
    hc.register('cache', async () => true);

    const result = await hc.check();
    assert.strictEqual(result.healthy, true);
    assert.strictEqual(result.checks.db, true);
    assert.strictEqual(result.checks.cache, true);
  });

  it('should report unhealthy when any check fails', async () => {
    const hc = new HealthCheck();

    hc.register('db', async () => true);
    hc.register('cache', async () => false);

    const result = await hc.check();
    assert.strictEqual(result.healthy, false);
    assert.strictEqual(result.checks.cache, false);
  });

  it('should handle check errors', async () => {
    const hc = new HealthCheck();

    hc.register('db', async () => {
      throw new Error('connection failed');
    });

    const result = await hc.check();
    assert.strictEqual(result.healthy, false);
    assert.strictEqual(result.checks.db, false);
  });

  it('should support optional checks', async () => {
    const hc = new HealthCheck();

    hc.register('db', async () => true, true);
    hc.register('cache', async () => false, false);

    const result = await hc.check();
    assert.strictEqual(result.healthy, true);
  });
});
