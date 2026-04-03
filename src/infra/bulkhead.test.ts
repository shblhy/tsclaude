import { describe, it, expect } from 'vitest';
import { Bulkhead } from './bulkhead';

describe('Bulkhead', () => {
  it('executes tasks under concurrency limit', async () => {
    const bh = new Bulkhead(3);
    const results: number[] = [];
    await bh.execute(async () => { results.push(1); });
    await bh.execute(async () => { results.push(2); });
    expect(results).toEqual([1, 2]);
  });

  it('tracks executed count in metrics', async () => {
    const bh = new Bulkhead(2);
    await bh.execute(async () => 'a');
    await bh.execute(async () => 'b');
    expect(bh.getMetrics().executed).toBe(2);
  });

  it('rejects when queue is full', async () => {
    const bh = new Bulkhead(1, 0);
    let rejected = false;
    // Block the bulkhead
    const blocker = bh.execute(() => new Promise(r => setTimeout(r, 50)));
    try {
      await bh.execute(async () => {});
    } catch (e) {
      rejected = true;
    }
    await blocker;
    expect(rejected).toBe(true);
    expect(bh.getMetrics().rejected).toBe(1);
  });

  it('returns value from executed function', async () => {
    const bh = new Bulkhead(2);
    const result = await bh.execute(async () => 42);
    expect(result).toBe(42);
  });

  it('getMetrics initial values are zero', () => {
    const bh = new Bulkhead(5);
    expect(bh.getMetrics()).toEqual({ executed: 0, rejected: 0 });
  });
});
