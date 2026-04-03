import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Pool } from './pool.js';

describe('Pool', () => {
  it('should acquire and release resources', async () => {
    const pool = new Pool(() => ({ id: Math.random() }), 2);
    const r1 = await pool.acquire();
    const r2 = await pool.acquire();
    assert.ok(r1);
    assert.ok(r2);
    pool.release(r1);
    pool.release(r2);
  });

  it('should wait when pool is exhausted', async () => {
    const pool = new Pool(() => ({ id: 1 }), 1);
    const r1 = await pool.acquire();

    let acquired = false;
    pool.acquire().then(() => { acquired = true; });

    await new Promise(resolve => setTimeout(resolve, 10));
    assert.strictEqual(acquired, false);

    pool.release(r1);
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.strictEqual(acquired, true);
  });

  it('should return pool size', () => {
    const pool = new Pool(() => ({}), 3);
    assert.strictEqual(pool.size(), 3);
  });

  it('should return available resources', async () => {
    const pool = new Pool(() => ({}), 2);
    assert.strictEqual(pool.available(), 2);
    const r1 = await pool.acquire();
    assert.strictEqual(pool.available(), 1);
    pool.release(r1);
    assert.strictEqual(pool.available(), 2);
  });

  it('should drain all resources', async () => {
    const pool = new Pool(() => ({}), 2);
    await pool.acquire();
    pool.drain();
    assert.strictEqual(pool.available(), 0);
  });
});
