import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Throttle } from './throttle.js';

describe('Throttle', () => {
  it('should throttle function calls', async () => {
    let count = 0;
    const fn = () => count++;
    const throttled = new Throttle(fn, 100);

    throttled.call();
    throttled.call();
    throttled.call();

    assert.strictEqual(count, 1);
  });

  it('should allow call after delay', async () => {
    let count = 0;
    const fn = () => count++;
    const throttled = new Throttle(fn, 50);

    throttled.call();
    await new Promise(resolve => setTimeout(resolve, 60));
    throttled.call();

    assert.strictEqual(count, 2);
  });

  it('should support trailing call', async () => {
    let count = 0;
    const fn = () => count++;
    const throttled = new Throttle(fn, 50, true);

    throttled.call();
    throttled.call();
    throttled.call();

    assert.strictEqual(count, 1);
    await new Promise(resolve => setTimeout(resolve, 60));
    assert.strictEqual(count, 2);
  });

  it('should cancel pending calls', async () => {
    let count = 0;
    const fn = () => count++;
    const throttled = new Throttle(fn, 50, true);

    throttled.call();
    throttled.call();
    throttled.cancel();

    await new Promise(resolve => setTimeout(resolve, 60));
    assert.strictEqual(count, 1);
  });
});
