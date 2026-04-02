/**
 * AbortController 工具测试
 *
 * 运行: npx tsx src/infra/abort_utils.test.ts
 */

import { createTimeoutSignal, combineSignals } from './abort_utils.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testTimeoutSignal() {
  const signal = createTimeoutSignal(50);

  assert(signal.aborted === false, 'should not be aborted initially');

  await new Promise(r => setTimeout(r, 60));

  assert(signal.aborted === true, 'should be aborted after timeout');

  console.log('✓ testTimeoutSignal');
}

async function testCombineSignals() {
  const controller1 = new AbortController();
  const controller2 = new AbortController();

  const combined = combineSignals([controller1.signal, controller2.signal]);

  assert(combined.aborted === false, 'should not be aborted initially');

  controller1.abort();

  assert(combined.aborted === true, 'should be aborted when any signal aborts');

  console.log('✓ testCombineSignals');
}

async function testCombineSignalsAlreadyAborted() {
  const controller1 = new AbortController();
  controller1.abort();

  const controller2 = new AbortController();

  const combined = combineSignals([controller1.signal, controller2.signal]);

  assert(combined.aborted === true, 'should be aborted if any signal is already aborted');

  console.log('✓ testCombineSignalsAlreadyAborted');
}

async function testCombineEmptySignals() {
  const combined = combineSignals([]);

  assert(combined.aborted === false, 'should not be aborted with empty signals');

  console.log('✓ testCombineEmptySignals');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testTimeoutSignal();
    await testCombineSignals();
    await testCombineSignalsAlreadyAborted();
    await testCombineEmptySignals();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
