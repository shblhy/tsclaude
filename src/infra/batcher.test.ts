/**
 * Batcher 测试
 *
 * 运行: npx tsx src/infra/batcher.test.ts
 */

import { Batcher } from './batcher.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testChunk() {
  const items = [1, 2, 3, 4, 5];
  const result = Batcher.chunk(items, 2);

  assert(result.length === 3, 'should create 3 batches');
  assert(result[0].length === 2, 'first batch should have 2 items');
  assert(result[2].length === 1, 'last batch should have 1 item');

  console.log('✓ testChunk');
}

function testByCondition() {
  const items = [1, 2, 3, 4, 5];
  const result = Batcher.byCondition(items, x => x % 2 === 0);

  assert(result.length === 2, 'should create 2 batches');
  assert(result[0].length === 2, 'even batch should have 2 items');
  assert(result[1].length === 3, 'odd batch should have 3 items');

  console.log('✓ testByCondition');
}

async function testProcess() {
  const items = [1, 2, 3, 4, 5];
  const processed: number[][] = [];

  await Batcher.process(items, 2, async batch => {
    processed.push(batch);
  });

  assert(processed.length === 3, 'should process 3 batches');
  assert(processed[0].length === 2, 'first batch should have 2 items');

  console.log('✓ testProcess');
}

async function testProcessWithDelay() {
  const items = [1, 2, 3];
  const start = Date.now();

  await Batcher.processWithDelay(items, 1, 50, async () => {});

  const elapsed = Date.now() - start;
  assert(elapsed >= 100, 'should delay between batches');

  console.log('✓ testProcessWithDelay');
}

function testFlatten() {
  const batches = [[1, 2], [3, 4], [5]];
  const result = Batcher.flatten(batches);

  assert(result.length === 5, 'should flatten to 5 items');
  assert(result[0] === 1, 'should preserve order');

  console.log('✓ testFlatten');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    testChunk();
    testByCondition();
    await testProcess();
    await testProcessWithDelay();
    testFlatten();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
