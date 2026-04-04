import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AsyncTimeoutGate } from './async_timeout_gate.ts';

describe('AsyncTimeoutGate', () => {
  it('resolves when promise completes within timeout', async () => {
    const gate = new AsyncTimeoutGate(500);
    const result = await gate.run(async () => 42);
    assert.equal(result, 42);
  });

  it('rejects with timeout error when exceeds limit', async () => {
    const gate = new AsyncTimeoutGate(50);
    await assert.rejects(
      () => gate.run(() => new Promise(resolve => setTimeout(() => resolve('late'), 200))),
      /timed out/i
    );
  });

  it('passes through errors from the wrapped function', async () => {
    const gate = new AsyncTimeoutGate(500);
    await assert.rejects(
      () => gate.run(async () => { throw new Error('inner error'); }),
      /inner error/
    );
  });

  it('withTimeout static method works independently', async () => {
    const result = await AsyncTimeoutGate.withTimeout(
      async () => 'hello',
      1000
    );
    assert.equal(result, 'hello');
  });

  it('timeoutMs is accessible', () => {
    const gate = new AsyncTimeoutGate(300);
    assert.equal(gate.timeoutMs, 300);
  });
});
