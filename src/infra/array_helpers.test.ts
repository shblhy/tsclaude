/**
 * ArrayHelpers 测试
 *
 * 运行: npx tsx src/infra/array_helpers.test.ts
 */

import { chunk, partition, groupBy, flatten, unique, compact } from './array_helpers.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testChunk() {
  const arr = [1, 2, 3, 4, 5, 6, 7];
  const result = chunk(arr, 3);

  assert(result.length === 3, 'should create 3 chunks');
  assert(result[0].length === 3, 'first chunk should have 3 items');
  assert(result[1].length === 3, 'second chunk should have 3 items');
  assert(result[2].length === 1, 'last chunk should have 1 item');
  assert(result[0][0] === 1 && result[0][2] === 3, 'should preserve order');
  console.log('✓ testChunk');
}

async function testPartition() {
  const arr = [1, 2, 3, 4, 5, 6];
  const [evens, odds] = partition(arr, x => x % 2 === 0);

  assert(evens.length === 3, 'should have 3 even numbers');
  assert(odds.length === 3, 'should have 3 odd numbers');
  assert(evens[0] === 2 && evens[2] === 6, 'evens should be correct');
  assert(odds[0] === 1 && odds[2] === 5, 'odds should be correct');
  console.log('✓ testPartition');
}

async function testGroupBy() {
  const arr = [
    { type: 'a', value: 1 },
    { type: 'b', value: 2 },
    { type: 'a', value: 3 },
    { type: 'b', value: 4 },
  ];
  const result = groupBy(arr, x => x.type);

  assert(result.size === 2, 'should create 2 groups');
  assert(result.get('a')!.length === 2, 'group a should have 2 items');
  assert(result.get('b')!.length === 2, 'group b should have 2 items');
  assert(result.get('a')![0].value === 1, 'should preserve order');
  console.log('✓ testGroupBy');
}

async function testFlatten() {
  const arr = [[1, 2], [3, 4], [5]];
  const result = flatten(arr);

  assert(result.length === 5, 'should flatten to 5 items');
  assert(result[0] === 1 && result[4] === 5, 'should preserve order');
  console.log('✓ testFlatten');
}

async function testUnique() {
  const arr = [1, 2, 2, 3, 1, 4, 3];
  const result = unique(arr);

  assert(result.length === 4, 'should have 4 unique items');
  assert(result[0] === 1 && result[3] === 4, 'should preserve first occurrence order');
  console.log('✓ testUnique');
}

async function testUniqueWithKey() {
  const arr = [
    { id: 1, name: 'a' },
    { id: 2, name: 'b' },
    { id: 1, name: 'c' },
  ];
  const result = unique(arr, x => x.id);

  assert(result.length === 2, 'should have 2 unique items by id');
  assert(result[0].name === 'a', 'should keep first occurrence');
  console.log('✓ testUniqueWithKey');
}

async function testCompact() {
  const arr = [1, null, 2, undefined, 3, 0, false, ''];
  const result = compact(arr);

  assert(result.length === 6, 'should remove null and undefined');
  assert(result.includes(1) && result.includes(0) && result.includes(false) && result.includes(''), 'should keep falsy values except null/undefined');
  console.log('✓ testCompact');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testChunk();
    await testPartition();
    await testGroupBy();
    await testFlatten();
    await testUnique();
    await testUniqueWithKey();
    await testCompact();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
