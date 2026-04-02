/**
 * AsyncUtils 测试
 *
 * 运行: npx tsx src/infra/async_utils.test.ts
 */

import { pMap, pLimit, pAll, pRace } from './async_utils.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testPMap() {
  const input = [1, 2, 3, 4, 5];
  const result = await pMap(input, async (x) => x * 2, { concurrency: 2 });

  assert(result.length === 5, 'should return all results');
  assert(result[0] === 2 && result[4] === 10, 'should map correctly');
  console.log('✓ testPMap');
}

async function testPLimit() {
  const limit = pLimit(2);
  let running = 0;
  let maxRunning = 0;

  const tasks = [1, 2, 3, 4, 5].map(x =>
    limit(async () => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await new Promise(r => setTimeout(r, 10));
      running--;
      return x * 2;
    })
  );

  const results = await Promise.all(tasks);
  assert(results.length === 5, 'should return all results');
  assert(maxRunning === 2, 'should limit concurrency to 2');
  console.log('✓ testPLimit');
}

async function testPAll() {
  const tasks = [
    async () => 1,
    async () => 2,
    async () => 3,
  ];
  const results = await pAll(tasks, { concurrency: 2 });

  assert(results.length === 3, 'should return all results');
  assert(results[0] === 1 && results[2] === 3, 'should execute all tasks');
  console.log('✓ testPAll');
}

async function testPRace() {
  const tasks = [
    async () => { await new Promise(r => setTimeout(r, 50)); return 'slow'; },
    async () => { await new Promise(r => setTimeout(r, 10)); return 'fast'; },
  ];
  const result = await pRace(tasks);

  assert(result === 'fast', 'should return fastest result');
  console.log('✓ testPRace');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testPMap();
    await testPLimit();
    await testPAll();
    await testPRace();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
