import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ResourcePool } from './resource_pool.js';

describe('ResourcePool', () => {
  it('should acquire and release resource', async () => {
    const pool = new ResourcePool({
      create: async () => ({ id: Math.random() }),
      max: 2,
    });

    const resource = await pool.acquire();
    assert.ok(resource);

    pool.release(resource);
    assert.strictEqual(pool.availableCount, 1);
  });

  it('should reuse released resources', async () => {
    const pool = new ResourcePool({
      create: async () => ({ id: Math.random() }),
      max: 1,
    });

    const r1 = await pool.acquire();
    pool.release(r1);

    const r2 = await pool.acquire();
    assert.strictEqual(r1.id, r2.id);
  });

  it('should respect max limit', async () => {
    const pool = new ResourcePool({
      create: async () => ({ id: Math.random() }),
      max: 2,
    });

    const r1 = await pool.acquire();
    const r2 = await pool.acquire();

    let acquired = false;
    const promise = pool.acquire().then(() => {
      acquired = true;
    });

    await new Promise(r => setTimeout(r, 10));
    assert.strictEqual(acquired, false);

    pool.release(r1);
    await promise;
    assert.strictEqual(acquired, true);
  });

  it('should validate resources', async () => {
    let validCount = 0;

    const pool = new ResourcePool({
      create: async () => ({ valid: true }),
      validate: async (r) => r.valid,
      max: 1,
    });

    const r1 = await pool.acquire();
    r1.valid = false;
    pool.release(r1);

    await pool.acquire();
    assert.strictEqual(pool.created, 2);
  });

  it('should destroy resources on drain', async () => {
    let destroyed = 0;

    const pool = new ResourcePool({
      create: async () => ({}),
      destroy: async () => { destroyed++; },
      max: 2,
    });

    await pool.acquire();
    await pool.acquire();

    await pool.drain();
    assert.strictEqual(destroyed, 2);
  });
});
