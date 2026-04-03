import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Semaphore } from './semaphore.js';

describe('Semaphore', () => {
  it('should control concurrent access', async () => {
    const sem = new Semaphore(2);
    await sem.acquire();
    await sem.acquire();
    assert.strictEqual(sem.available(), 0);
    sem.release();
    assert.strictEqual(sem.available(), 1);
  });

  it('should block when no permits available', async () => {
    const sem = new Semaphore(1);
    await sem.acquire();

    let acquired = false;
    sem.acquire().then(() => { acquired = true; });

    await new Promise(resolve => setTimeout(resolve, 10));
    assert.strictEqual(acquired, false);

    sem.release();
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.strictEqual(acquired, true);
  });

  it('should run function with semaphore', async () => {
    const sem = new Semaphore(1);
    let result = 0;
    await sem.runExclusive(async () => {
      result = 42;
    });
    assert.strictEqual(result, 42);
    assert.strictEqual(sem.available(), 1);
  });

  it('should return available permits', async () => {
    const sem = new Semaphore(3);
    assert.strictEqual(sem.available(), 3);
    await sem.acquire();
    assert.strictEqual(sem.available(), 2);
  });
});
