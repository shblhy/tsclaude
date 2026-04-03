/**
 * Alternative 测试
 *
 * 运行: npx tsx src/infra/alternative.test.ts
 */

import { Alternative } from './alternative.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testEmpty() {
  const alt = Alternative.array<number>();
  assert(JSON.stringify(alt.empty()) === '[]', 'should return empty array');
  console.log('✓ testEmpty');
}

function testAlt() {
  const alt = Alternative.array<number>();
  const result = alt.alt([1, 2], [3, 4]);
  assert(JSON.stringify(result) === '[1,2,3,4]', 'should combine arrays');
  console.log('✓ testAlt');
}

function testSome() {
  const alt = Alternative.array<number>();
  const result = alt.some([[1, 2], [], [3, 4], []]);
  assert(JSON.stringify(result) === '[1,2,3,4]', 'should combine all non-empty');
  console.log('✓ testSome');
}

function testMany() {
  const alt = Alternative.array<number>();
  const result = alt.many([1, 2], 3);
  assert(JSON.stringify(result) === '[1,2,1,2,1,2]', 'should repeat array');
  console.log('✓ testMany');
}

console.log('Running Alternative tests...\n');
testEmpty();
testAlt();
testSome();
testMany();
console.log('\n✓ All tests passed');
