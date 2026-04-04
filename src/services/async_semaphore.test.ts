import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AsyncSemaphore } from './async_semaphore.ts';

describe('AsyncSemaphore', () => {
  it('allows concurrent access up to limit', async () => {
    const sem = new AsyncSemaphore(2);
    const release1 = await sem.acquire();
    const release2 = await sem.acquire();
    assert.equal(sem.available(), 0);
    release1();
    assert.equal(sem.available(), 1);
    release2();
  });

  it('queues requests beyond limit', async () => {
    const sem = new AsyncSemaphore(1);
    const order: number[] = [];
    const r1 = await sem.acquire();
    const p2 = sem.acquire().then(r => { order.push(2); return r; });
    order.push(1);
    r1();
    const r2 = await p2;
    r2();
    assert.deepEqual(order, [1, 2]);
  });

  it('available returns remaining permits', () => {
    const sem = new AsyncSemaphore(3);
    assert.equal(sem.available(), 3);
  });

  it('runExclusive releases after fn completes', async () => {
    const sem = new AsyncSemaphore(1);
    let result = 0;
    await sem.runExclusive(async () => { result = 42; });
    assert.equal(result, 42);
    assert.equal(sem.available(), 1);
  });

  it('runExclusive releases even on error', async () => {
    const sem = new AsyncSemaphore(1);
    await assert.rejects(() => sem.runExclusive(async () => { throw new Error('boom'); }));
    assert.equal(sem.available(), 1);
  });
});
