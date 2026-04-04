import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Semaphore } from './semaphore.ts';

describe('Semaphore', () => {
  it('allows up to concurrency limit simultaneous acquires', async () => {
    const sem = new Semaphore(2);
    const release1 = await sem.acquire();
    const release2 = await sem.acquire();
    assert.equal(sem.available(), 0);
    release1();
    assert.equal(sem.available(), 1);
    release2();
    assert.equal(sem.available(), 2);
  });

  it('queues acquire when at limit and resolves when released', async () => {
    const sem = new Semaphore(1);
    const order: number[] = [];
    const r1 = await sem.acquire();
    order.push(1);
    const p2 = sem.acquire().then((r2) => { order.push(2); r2(); });
    r1();
    await p2;
    assert.deepEqual(order, [1, 2]);
  });

  it('run() acquires then releases after async fn', async () => {
    const sem = new Semaphore(1);
    let inside = false;
    await sem.run(async () => {
      inside = true;
      assert.equal(sem.available(), 0);
    });
    assert.equal(inside, true);
    assert.equal(sem.available(), 1);
  });

  it('run() releases even on error', async () => {
    const sem = new Semaphore(1);
    await assert.rejects(() => sem.run(async () => { throw new Error('boom'); }));
    assert.equal(sem.available(), 1);
  });
});
