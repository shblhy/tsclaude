/**
 * CircuitBreaker 测试
 *
 * 运行: npx tsx src/infra/circuit_breaker.test.ts
 */

import { CircuitBreaker } from './circuit_breaker.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testClosedState() {
  const breaker = new CircuitBreaker({ failureThreshold: 3, resetTimeoutMs: 100 });
  let callCount = 0;

  const result = await breaker.execute(async () => {
    callCount++;
    return 'success';
  });

  assert(result === 'success', 'should execute and return result');
  assert(callCount === 1, 'should call function');

  console.log('✓ testClosedState');
}

async function testOpenState() {
  const breaker = new CircuitBreaker({ failureThreshold: 2, resetTimeoutMs: 100 });

  // Trigger failures to open circuit
  for (let i = 0; i < 2; i++) {
    try {
      await breaker.execute(async () => { throw new Error('fail'); });
    } catch (e) {}
  }

  // Circuit should be open now
  let threw = false;
  try {
    await breaker.execute(async () => 'success');
  } catch (e: any) {
    threw = true;
    assert(e.message.includes('Circuit breaker is open'), 'should throw circuit open error');
  }

  assert(threw === true, 'should reject when circuit is open');

  console.log('✓ testOpenState');
}

async function testHalfOpenState() {
  const breaker = new CircuitBreaker({ failureThreshold: 2, resetTimeoutMs: 50 });

  // Open the circuit
  for (let i = 0; i < 2; i++) {
    try {
      await breaker.execute(async () => { throw new Error('fail'); });
    } catch (e) {}
  }

  // Wait for reset timeout
  await new Promise(r => setTimeout(r, 60));

  // Should be half-open now, allow one request
  const result = await breaker.execute(async () => 'success');
  assert(result === 'success', 'should allow request in half-open state');

  console.log('✓ testHalfOpenState');
}

async function testSuccessResetsFailureCount() {
  const breaker = new CircuitBreaker({ failureThreshold: 3, resetTimeoutMs: 100 });

  // One failure
  try {
    await breaker.execute(async () => { throw new Error('fail'); });
  } catch (e) {}

  // One success
  await breaker.execute(async () => 'success');

  // Two more failures (should not open circuit)
  for (let i = 0; i < 2; i++) {
    try {
      await breaker.execute(async () => { throw new Error('fail'); });
    } catch (e) {}
  }

  // Should still be closed
  const result = await breaker.execute(async () => 'success');
  assert(result === 'success', 'should still accept requests');

  console.log('✓ testSuccessResetsFailureCount');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testClosedState();
    await testOpenState();
    await testHalfOpenState();
    await testSuccessResetsFailureCount();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
