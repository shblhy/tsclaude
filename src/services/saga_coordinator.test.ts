import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SagaCoordinator } from './saga_coordinator.ts';

describe('SagaCoordinator', () => {
  it('completes all steps on success', async () => {
    const saga = new SagaCoordinator();
    const log: string[] = [];
    saga.addStep({ name: 'step1', execute: () => { log.push('exec1'); } });
    saga.addStep({ name: 'step2', execute: () => { log.push('exec2'); } });

    const result = await saga.execute();
    assert.equal(result.status, 'completed');
    assert.deepEqual(result.completedSteps, ['step1', 'step2']);
    assert.deepEqual(log, ['exec1', 'exec2']);
  });

  it('compensates in reverse order on failure', async () => {
    const log: string[] = [];
    const saga = new SagaCoordinator();
    saga.addStep({
      name: 'step1',
      execute: () => { log.push('exec1'); },
      compensate: () => { log.push('comp1'); },
    });
    saga.addStep({
      name: 'step2',
      execute: () => { log.push('exec2'); },
      compensate: () => { log.push('comp2'); },
    });
    saga.addStep({
      name: 'step3',
      execute: () => { throw new Error('step3 failed'); },
    });

    const result = await saga.execute();
    assert.equal(result.status, 'compensated');
    assert.equal(result.failedStep, 'step3');
    assert.ok(log.includes('comp2'));
    assert.ok(log.includes('comp1'));
    // comp2 should come before comp1
    assert.ok(log.indexOf('comp2') < log.indexOf('comp1'));
  });

  it('status is completed after successful run', async () => {
    const saga = new SagaCoordinator();
    saga.addStep({ name: 's1', execute: () => {} });
    await saga.execute();
    assert.equal(saga.getStatus(), 'completed');
  });

  it('status is failed after compensated run', async () => {
    const saga = new SagaCoordinator();
    saga.addStep({ name: 's1', execute: () => { throw new Error('fail'); } });
    await saga.execute();
    assert.equal(saga.getStatus(), 'failed');
  });

  it('empty saga completes immediately', async () => {
    const saga = new SagaCoordinator();
    const result = await saga.execute();
    assert.equal(result.status, 'completed');
    assert.equal(result.completedSteps.length, 0);
  });
});
