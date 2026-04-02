/**
 * Pool 测试
 *
 * 运行: npx tsx src/infra/pool.test.ts
 */

import { Pool } from './pool.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicAcquireRelease() {
  let createCount = 0;
  const pool = new Pool({
    create: async () => {
      createCount++;
      return { id: createCount };
    },
    destroy: async () => {},
    max: 2,
  });

  const resource1 = await pool.acquire();
  assert(resource1.id === 1, 'should create first resource');

  const resource2 = await pool.acquire();
  assert(resource2.id === 2, 'should create second resource');

  pool.release(resource1);
  const resource3 = await pool.acquire();
  assert(resource3.id === 1, 'should reuse released resource');

  console.log('✓ testBasicAcquireRelease');
}

async function testMaxLimit() {
  const pool = new Pool({
    create: async () => ({ id: Math.random() }),
    destroy: async () => {},
    max: 2,
  });

  const r1 = await pool.acquire();
  const r2 = await pool.acquire();

  let acquired = false;
  const promise = pool.acquire().then(() => { acquired = true; });

  await new Promise(r => setTimeout(r, 10));
  assert(acquired === false, 'should wait when pool is full');

  pool.release(r1);
  await promise;
  assert(acquired === true, 'should acquire after release');

  console.log('✓ testMaxLimit');
}

async function testUse() {
  let useCount = 0;
  const pool = new Pool({
    create: async () => ({ value: 42 }),
    destroy: async () => {},
    max: 2,
  });

  const result = await pool.use(async (resource) => {
    useCount++;
    return resource.value * 2;
  });

  assert(result === 84, 'should return result');
  assert(useCount === 1, 'should execute function');

  console.log('✓ testUse');
}

async function testDestroy() {
  let destroyCount = 0;
  const pool = new Pool({
    create: async () => ({ id: 1 }),
    destroy: async () => { destroyCount++; },
    max: 2,
  });

  const r1 = await pool.acquire();
  const r2 = await pool.acquire();

  pool.release(r1);
  pool.release(r2);

  await pool.drain();

  assert(destroyCount === 2, 'should destroy all resources');

  console.log('✓ testDestroy');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicAcquireRelease();
    await testMaxLimit();
    await testUse();
    await testDestroy();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
