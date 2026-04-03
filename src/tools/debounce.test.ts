import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Debounce } from './debounce.js';

describe('Debounce', () => {
  it('should delay execution', async () => {
    let count = 0;
    const fn = () => { count++; };
    const debounced = new Debounce(fn, 50);

    debounced.call();
    debounced.call();
    debounced.call();

    assert.strictEqual(count, 0);
    await new Promise(resolve => setTimeout(resolve, 100));
    assert.strictEqual(count, 1);
  });

  it('should cancel pending execution', async () => {
    let count = 0;
    const fn = () => { count++; };
    const debounced = new Debounce(fn, 50);

    debounced.call();
    debounced.cancel();

    await new Promise(resolve => setTimeout(resolve, 100));
    assert.strictEqual(count, 0);
  });

  it('should execute immediately if leading is true', async () => {
    let count = 0;
    const fn = () => { count++; };
    const debounced = new Debounce(fn, 50, true);

    debounced.call();
    assert.strictEqual(count, 1);

    debounced.call();
    await new Promise(resolve => setTimeout(resolve, 100));
    assert.strictEqual(count, 1);
  });

  it('should pass arguments to function', async () => {
    let result = 0;
    const fn = (a: number, b: number) => { result = a + b; };
    const debounced = new Debounce(fn, 50);

    debounced.call(5, 10);
    await new Promise(resolve => setTimeout(resolve, 100));
    assert.strictEqual(result, 15);
  });
});
