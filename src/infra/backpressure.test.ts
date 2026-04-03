import { describe, it, expect } from 'vitest';
import { Backpressure } from './backpressure';

describe('Backpressure', () => {
  it('executes tasks when under capacity', async () => {
    const bp = new Backpressure(3);
    const results: number[] = [];

    await bp.push(async () => { results.push(1); });
    await bp.push(async () => { results.push(2); });

    expect(results).toEqual([1, 2]);
  });

  it('size reflects current buffer length during execution', async () => {
    const bp = new Backpressure(2);
    const sizes: number[] = [];

    const task = async () => {
      sizes.push(bp.size());
    };

    await bp.push(task);
    expect(sizes).toEqual([1]);
  });

  it('size returns 0 when idle', () => {
    const bp = new Backpressure(2);
    expect(bp.size()).toBe(0);
  });

  it('runs multiple tasks sequentially respecting capacity', async () => {
    const bp = new Backpressure(1);
    const order: number[] = [];

    // Run tasks one at a time
    await bp.push(async () => { order.push(1); });
    await bp.push(async () => { order.push(2); });
    await bp.push(async () => { order.push(3); });

    expect(order).toEqual([1, 2, 3]);
  });
});
