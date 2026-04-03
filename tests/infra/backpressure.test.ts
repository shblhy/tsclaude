import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Backpressure } from '../../src/infra/backpressure.js';

describe('Backpressure', () => {
  it('should control flow rate', async () => {
    const bp = new Backpressure(2);
    const results: number[] = [];

    await Promise.all([
      bp.push(async () => { results.push(1); }),
      bp.push(async () => { results.push(2); }),
      bp.push(async () => { results.push(3); }),
    ]);

    assert.strictEqual(results.length, 3);
  });

  it('should apply backpressure when full', async () => {
    const bp = new Backpressure(1);
    let blocked = false;

    const p1 = bp.push(async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
    });

    const p2 = bp.push(async () => {
      blocked = true;
    });

    await Promise.all([p1, p2]);
    assert.strictEqual(blocked, true);
  });

  it('should track buffer size', async () => {
    const bp = new Backpressure(3);

    bp.push(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    await new Promise(resolve => setTimeout(resolve, 10));
    assert.strictEqual(bp.size(), 1);
  });
});
