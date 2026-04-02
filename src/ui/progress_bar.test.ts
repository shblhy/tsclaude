/**
 * ProgressBar 测试
 *
 * 运行: npx tsx src/ui/progress_bar.test.ts
 */

import { ProgressBar } from './progress_bar.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicProgress() {
  const output: string[] = [];
  const bar = new ProgressBar({
    total: 100,
    output: (text) => output.push(text),
  });

  bar.update(0);
  bar.update(50);
  bar.update(100);

  assert(output.length === 3, 'should output progress updates');
  assert(output[2].includes('100'), 'should show completion');

  console.log('✓ testBasicProgress');
}

function testIncrement() {
  const output: string[] = [];
  const bar = new ProgressBar({
    total: 10,
    output: (text) => output.push(text),
  });

  bar.increment();
  bar.increment(5);

  assert(output.length === 2, 'should output increments');

  console.log('✓ testIncrement');
}

function testCustomFormat() {
  const output: string[] = [];
  const bar = new ProgressBar({
    total: 100,
    format: 'Progress: {value}/{total}',
    output: (text) => output.push(text),
  });

  bar.update(50);

  assert(output[0].includes('50/100'), 'should use custom format');

  console.log('✓ testCustomFormat');
}

function testComplete() {
  const output: string[] = [];
  const bar = new ProgressBar({
    total: 100,
    output: (text) => output.push(text),
  });

  bar.update(100);

  assert(output.some(o => o.includes('100')), 'should show completion');

  console.log('✓ testComplete');
}

function testOverflow() {
  const bar = new ProgressBar({ total: 100 });

  bar.update(150); // Should not throw

  console.log('✓ testOverflow');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicProgress();
    testIncrement();
    testCustomFormat();
    testComplete();
    testOverflow();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
