import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Bulkhead } from '../../src/infra/bulkhead.js';

describe('Bulkhead', () => {
  it('should limit concurrent executions', async () => {
    const bulkhead = new Bulkhead(2);
    let concurrent = 0;
    let maxConcurrent = 0;

    const task = async () => {
      concurrent++;
      maxConcurrent = Math.max(maxConcurrent, concurrent);
      await new Promise(resolve => setTimeout(resolve, 10));
      concurrent--;
    };

    await Promise.all([
      bulkhead.execute(task),
      bulkhead.execute(task),
      bulkhead.execute(task),
      bulkhead.execute(task),
    ]);

    assert.strictEqual(maxConcurrent, 2);
  });

  it('should reject when queue is full', async () => {
    const bulkhead = new Bulkhead(1, 1);

    bulkhead.execute(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    await new Promise(resolve => setTimeout(resolve, 10));

    bulkhead.execute(async () => {});

    await assert.rejects(
      bulkhead.execute(async () => {}),
      /Bulkhead queue full/
    );
  });

  it('should track metrics', async () => {
    const bulkhead = new Bulkhead(2);

    await bulkhead.execute(async () => {});
    await bulkhead.execute(async () => {});

    const metrics = bulkhead.getMetrics();
    assert.strictEqual(metrics.executed, 2);
    assert.strictEqual(metrics.rejected, 0);
  });
});
