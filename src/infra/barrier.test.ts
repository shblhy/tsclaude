import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Barrier } from './barrier';

describe('Barrier', () => {
  it('should wait for all parties', async () => {
    const barrier = new Barrier(3);
    const results: number[] = [];

    const p1 = barrier.wait().then(() => results.push(1));
    const p2 = barrier.wait().then(() => results.push(2));
    const p3 = barrier.wait().then(() => results.push(3));

    await Promise.all([p1, p2, p3]);
    assert.strictEqual(results.length, 3);
  });

  it('should block until all parties arrive', async () => {
    const barrier = new Barrier(2);
    let completed = false;

    const p1 = barrier.wait().then(() => { completed = true; });

    await new Promise(resolve => setTimeout(resolve, 10));
    assert.strictEqual(completed, false);

    await barrier.wait();
    await p1;
    assert.strictEqual(completed, true);
  });

  it('should reset and reuse', async () => {
    const barrier = new Barrier(2);

    await Promise.all([barrier.wait(), barrier.wait()]);
    assert.strictEqual(barrier.getNumberWaiting(), 0);

    await Promise.all([barrier.wait(), barrier.wait()]);
    assert.strictEqual(barrier.getNumberWaiting(), 0);
  });

  it('should report parties count', () => {
    const barrier = new Barrier(5);
    assert.strictEqual(barrier.getParties(), 5);
  });

  it('should report waiting count', async () => {
    const barrier = new Barrier(3);
    assert.strictEqual(barrier.getNumberWaiting(), 0);

    const p1 = barrier.wait();
    assert.strictEqual(barrier.getNumberWaiting(), 1);

    const p2 = barrier.wait();
    assert.strictEqual(barrier.getNumberWaiting(), 2);

    await barrier.wait();
    await Promise.all([p1, p2]);
    assert.strictEqual(barrier.getNumberWaiting(), 0);
  });

  it('should reset manually', async () => {
    const barrier = new Barrier(3);

    barrier.wait();
    barrier.wait();
    assert.strictEqual(barrier.getNumberWaiting(), 2);

    barrier.reset();
    assert.strictEqual(barrier.getNumberWaiting(), 0);
  });
});
