import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Stopwatch } from './stopwatch';

describe('Stopwatch', () => {
  it('should start and stop', () => {
    const sw = new Stopwatch();
    sw.start();
    assert.strictEqual(sw.isRunning(), true);
    sw.stop();
    assert.strictEqual(sw.isRunning(), false);
  });

  it('should measure elapsed time', async () => {
    const sw = new Stopwatch();
    sw.start();
    await new Promise(resolve => setTimeout(resolve, 10));
    sw.stop();

    const elapsed = sw.elapsed();
    assert.ok(elapsed >= 10);
  });

  it('should reset', () => {
    const sw = new Stopwatch();
    sw.start();
    sw.stop();
    sw.reset();

    assert.strictEqual(sw.elapsed(), 0);
    assert.strictEqual(sw.isRunning(), false);
  });

  it('should support restart', async () => {
    const sw = new Stopwatch();
    sw.start();
    await new Promise(resolve => setTimeout(resolve, 10));
    sw.restart();

    assert.strictEqual(sw.isRunning(), true);
    assert.ok(sw.elapsed() < 10);
  });

  it('should accumulate time across multiple runs', async () => {
    const sw = new Stopwatch();

    sw.start();
    await new Promise(resolve => setTimeout(resolve, 10));
    sw.stop();

    const first = sw.elapsed();

    sw.start();
    await new Promise(resolve => setTimeout(resolve, 10));
    sw.stop();

    assert.ok(sw.elapsed() >= first + 10);
  });
});
