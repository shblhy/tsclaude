/**
 * ApiQuotaWindowTracker 测试
 *
 * 运行: npx tsx src/services/api_quota_window_tracker.test.ts
 */

import { ApiQuotaWindowTracker } from './api_quota_window_tracker.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function assertEqual<T>(a: T, b: T, message: string): void {
  if (a !== b) throw new Error(`Assertion failed: ${message}\n  expected: ${JSON.stringify(b)}\n  got:      ${JSON.stringify(a)}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

function testInitialState() {
  const tracker = new ApiQuotaWindowTracker({ windowMs: 60_000, maxRequests: 10 });
  assertEqual(tracker.requestCount(), 0, 'initial count should be 0');
  assert(tracker.isWithinQuota(), 'should be within quota initially');
  console.log('✓ testInitialState');
}

function testRecordRequest() {
  const tracker = new ApiQuotaWindowTracker({ windowMs: 60_000, maxRequests: 10 });
  tracker.record();
  tracker.record();
  assertEqual(tracker.requestCount(), 2, 'count should be 2 after 2 records');
  console.log('✓ testRecordRequest');
}

function testExceedQuota() {
  const tracker = new ApiQuotaWindowTracker({ windowMs: 60_000, maxRequests: 3 });
  tracker.record();
  tracker.record();
  tracker.record();
  assert(!tracker.isWithinQuota(), 'should exceed quota after maxRequests');
  console.log('✓ testExceedQuota');
}

function testRemainingRequests() {
  const tracker = new ApiQuotaWindowTracker({ windowMs: 60_000, maxRequests: 10 });
  tracker.record();
  tracker.record();
  assertEqual(tracker.remaining(), 8, 'remaining should be 8 after 2 records');
  console.log('✓ testRemainingRequests');
}

function testExpiredWindowEviction() {
  // Short window for testing
  const tracker = new ApiQuotaWindowTracker({ windowMs: 50, maxRequests: 10 });
  tracker.record();
  tracker.record();
  assertEqual(tracker.requestCount(), 2, 'count should be 2 before expiry');

  return new Promise<void>(resolve => {
    setTimeout(() => {
      // After window expiry, old records should be evicted
      assertEqual(tracker.requestCount(), 0, 'count should be 0 after window expires');
      assert(tracker.isWithinQuota(), 'should be within quota after window expires');
      console.log('✓ testExpiredWindowEviction');
      resolve();
    }, 100);
  });
}

function testResetClearsAll() {
  const tracker = new ApiQuotaWindowTracker({ windowMs: 60_000, maxRequests: 5 });
  tracker.record();
  tracker.record();
  tracker.reset();
  assertEqual(tracker.requestCount(), 0, 'count should be 0 after reset');
  assert(tracker.isWithinQuota(), 'should be within quota after reset');
  console.log('✓ testResetClearsAll');
}

function testZeroRemaining() {
  const tracker = new ApiQuotaWindowTracker({ windowMs: 60_000, maxRequests: 2 });
  tracker.record();
  tracker.record();
  assertEqual(tracker.remaining(), 0, 'remaining should be 0 when exhausted');
  console.log('✓ testZeroRemaining');
}

function testUsagePercentage() {
  const tracker = new ApiQuotaWindowTracker({ windowMs: 60_000, maxRequests: 10 });
  tracker.record();
  tracker.record();
  tracker.record();
  const pct = tracker.usagePercentage();
  assertEqual(pct, 30, 'usage percentage should be 30%');
  console.log('✓ testUsagePercentage');
}

function testStats() {
  const tracker = new ApiQuotaWindowTracker({ windowMs: 60_000, maxRequests: 10 });
  tracker.record();
  tracker.record();
  const stats = tracker.stats();
  assertEqual(stats.count, 2, 'stats.count should be 2');
  assertEqual(stats.max, 10, 'stats.max should be 10');
  assertEqual(stats.remaining, 8, 'stats.remaining should be 8');
  assert(stats.windowMs === 60_000, 'stats.windowMs should be 60000');
  console.log('✓ testStats');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testInitialState();
    testRecordRequest();
    testExceedQuota();
    testRemainingRequests();
    await testExpiredWindowEviction();
    testResetClearsAll();
    testZeroRemaining();
    testUsagePercentage();
    testStats();
    console.log('\n✅ All ApiQuotaWindowTracker tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
