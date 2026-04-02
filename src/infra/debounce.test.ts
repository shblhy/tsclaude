/**
 * Debounce 测试
 *
 * 运行: npx tsx src/infra/debounce.test.ts
 */

import { debounce, throttle } from './debounce.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testDebounce() {
  let count = 0;
  const fn = debounce(() => { count++; }, 50);

  fn();
  fn();
  fn();

  assert(count === 0, 'should not execute immediately');

  await new Promise(r => setTimeout(r, 60));
  assert(count === 1, 'should execute once after delay');

  console.log('✓ testDebounce');
}

async function testThrottle() {
  let count = 0;
  const fn = throttle(() => { count++; }, 50);

  fn();
  assert(count === 1, 'should execute immediately');

  fn();
  fn();
  assert(count === 1, 'should not execute again within throttle period');

  await new Promise(r => setTimeout(r, 60));
  fn();
  assert(count === 2, 'should execute again after throttle period');

  console.log('✓ testThrottle');
}

async function testDebounceLeading() {
  let count = 0;
  const fn = debounce(() => { count++; }, 50, { leading: true, trailing: false });

  fn();
  assert(count === 1, 'should execute immediately with leading');

  fn();
  fn();
  assert(count === 1, 'should not execute again until delay');

  await new Promise(r => setTimeout(r, 60));
  assert(count === 1, 'should not execute trailing call');

  console.log('✓ testDebounceLeading');
}

async function testDebounceCancel() {
  let count = 0;
  const fn = debounce(() => { count++; }, 50);

  fn();
  fn.cancel();

  await new Promise(r => setTimeout(r, 60));
  assert(count === 0, 'should not execute after cancel');

  console.log('✓ testDebounceCancel');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testDebounce();
    await testThrottle();
    await testDebounceLeading();
    await testDebounceCancel();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
