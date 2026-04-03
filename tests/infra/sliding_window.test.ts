import { describe, it } from 'node:test';
import assert from 'node:assert';
import { SlidingWindow } from '../../src/infra/sliding_window.js';

describe('SlidingWindow', () => {
  it('should track events in window', () => {
    const window = new SlidingWindow(1000);

    window.add(1);
    window.add(2);
    window.add(3);

    assert.strictEqual(window.count(), 3);
  });

  it('should expire old events', async () => {
    const window = new SlidingWindow(50);

    window.add(1);
    window.add(2);

    await new Promise(resolve => setTimeout(resolve, 60));

    assert.strictEqual(window.count(), 0);
  });

  it('should calculate rate', async () => {
    const window = new SlidingWindow(1000);

    window.add(1);
    window.add(2);
    window.add(3);

    await new Promise(resolve => setTimeout(resolve, 100));

    const rate = window.rate();
    assert.ok(rate > 0);
  });

  it('should get sum of values', () => {
    const window = new SlidingWindow(1000);

    window.add(10);
    window.add(20);
    window.add(30);

    assert.strictEqual(window.sum(), 60);
  });
});
