/**
 * Spinner 测试
 *
 * 运行: npx tsx src/ui/spinner.test.ts
 */

import { Spinner } from './spinner.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicSpinner() {
  const output: string[] = [];
  const spinner = new Spinner({
    text: 'Loading...',
    output: (text) => output.push(text),
  });

  spinner.start();
  await new Promise(r => setTimeout(r, 100));
  spinner.stop();

  assert(output.length > 0, 'should output frames');
  assert(output.some(o => o.includes('Loading')), 'should include text');

  console.log('✓ testBasicSpinner');
}

async function testUpdateText() {
  const output: string[] = [];
  const spinner = new Spinner({
    text: 'Initial',
    interval: 20,
    output: (text) => output.push(text),
  });

  spinner.start();
  await new Promise(r => setTimeout(r, 100));
  spinner.setText('Updated');
  await new Promise(r => setTimeout(r, 100));
  spinner.stop();

  assert(output.some(o => o.includes('Initial')), 'should show initial text');
  assert(output.some(o => o.includes('Updated')), 'should show updated text');

  console.log('✓ testUpdateText');
}

async function testSucceed() {
  const output: string[] = [];
  const spinner = new Spinner({
    text: 'Task',
    output: (text) => output.push(text),
  });

  spinner.start();
  await new Promise(r => setTimeout(r, 50));
  spinner.succeed('Done!');

  assert(output.some(o => o.includes('Done')), 'should show success message');

  console.log('✓ testSucceed');
}

async function testFail() {
  const output: string[] = [];
  const spinner = new Spinner({
    text: 'Task',
    output: (text) => output.push(text),
  });

  spinner.start();
  await new Promise(r => setTimeout(r, 50));
  spinner.fail('Error!');

  assert(output.some(o => o.includes('Error')), 'should show error message');

  console.log('✓ testFail');
}

async function testMultipleStarts() {
  const spinner = new Spinner({ text: 'Test' });

  spinner.start();
  spinner.start(); // Should not throw

  spinner.stop();

  console.log('✓ testMultipleStarts');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicSpinner();
    await testUpdateText();
    await testSucceed();
    await testFail();
    await testMultipleStarts();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
