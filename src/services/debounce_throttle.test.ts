import { describe, it } from 'node:test';
import assert from 'node:assert';
import { debounce, throttle } from './debounce_throttle.js';

describe('Debounce', () => {
  it('should delay execution', async () => {
    let count = 0;
    const fn = debounce(() => { count++; }, 50);

    fn();
    fn();
    fn();

    assert.strictEqual(count, 0);
    await new Promise(r => setTimeout(r, 60));
    assert.strictEqual(count, 1);
  });

  it('should cancel previous calls', async () => {
    let value = 0;
    const fn = debounce((v: number) => { value = v; }, 50);

    fn(1);
    await new Promise(r => setTimeout(r, 20));
    fn(2);
    await new Promise(r => setTimeout(r, 20));
    fn(3);

    await new Promise(r => setTimeout(r, 60));
    assert.strictEqual(value, 3);
  });

  it('should support leading edge', async () => {
    let count = 0;
    const fn = debounce(() => { count++; }, 50, { leading: true });

    fn();
    assert.strictEqual(count, 1);

    fn();
    fn();
    await new Promise(r => setTimeout(r, 60));
    assert.strictEqual(count, 2);
  });
});

describe('Throttle', () => {
  it('should limit execution rate', async () => {
    let count = 0;
    const fn = throttle(() => { count++; }, 50);

    fn();
    fn();
    fn();

    assert.strictEqual(count, 1);
    await new Promise(r => setTimeout(r, 60));
    fn();
    assert.strictEqual(count, 2);
  });

  it('should execute trailing call', async () => {
    let value = 0;
    const fn = throttle((v: number) => { value = v; }, 50);

    fn(1);
    fn(2);
    fn(3);

    await new Promise(r => setTimeout(r, 60));
    assert.strictEqual(value, 3);
  });
});
