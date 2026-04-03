import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Saga } from '../../src/infra/saga.js';

describe('Saga', () => {
  it('should execute all steps successfully', async () => {
    const results: string[] = [];
    const saga = new Saga();

    saga.addStep(
      async () => { results.push('step1'); },
      async () => { results.splice(results.indexOf('step1'), 1); }
    );

    saga.addStep(
      async () => { results.push('step2'); },
      async () => { results.splice(results.indexOf('step2'), 1); }
    );

    await saga.execute();
    assert.deepStrictEqual(results, ['step1', 'step2']);
  });

  it('should compensate on failure', async () => {
    const results: string[] = [];
    const saga = new Saga();

    saga.addStep(
      async () => { results.push('step1'); },
      async () => { results.splice(results.indexOf('step1'), 1); }
    );

    saga.addStep(
      async () => { throw new Error('fail'); },
      async () => {}
    );

    await assert.rejects(saga.execute(), /fail/);
    assert.deepStrictEqual(results, []);
  });

  it('should support async compensation', async () => {
    const results: string[] = [];
    const saga = new Saga();

    saga.addStep(
      async () => { results.push('step1'); },
      async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
        results.splice(results.indexOf('step1'), 1);
      }
    );

    saga.addStep(
      async () => { throw new Error('fail'); },
      async () => {}
    );

    await assert.rejects(saga.execute(), /fail/);
    assert.deepStrictEqual(results, []);
  });
});
