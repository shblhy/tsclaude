/**
 * SessionDurationTracker 测试
 *
 * 运行: npx tsx src/services/session_duration_tracker.test.ts
 */

import { SessionDurationTracker } from './session_duration_tracker.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function assertEqual<T>(a: T, b: T, message: string): void {
  if (a !== b) throw new Error(`Assertion failed: ${message}\n  expected: ${JSON.stringify(b)}\n  got:      ${JSON.stringify(a)}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

function testInitialNotStarted() {
  const tracker = new SessionDurationTracker();
  assertEqual(tracker.isActive(), false, 'should not be active initially');
  assertEqual(tracker.elapsedMs(), 0, 'elapsed should be 0 before start');
  console.log('✓ testInitialNotStarted');
}

async function testStartAndElapsed() {
  const tracker = new SessionDurationTracker();
  tracker.start();
  assert(tracker.isActive(), 'should be active after start');

  await new Promise(r => setTimeout(r, 50));
  const elapsed = tracker.elapsedMs();
  assert(elapsed >= 40, `elapsed should be >= 40ms, got ${elapsed}`);
  tracker.stop();
  console.log('✓ testStartAndElapsed');
}

async function testStopFreezesElapsed() {
  const tracker = new SessionDurationTracker();
  tracker.start();
  await new Promise(r => setTimeout(r, 50));
  tracker.stop();

  const elapsed1 = tracker.elapsedMs();
  await new Promise(r => setTimeout(r, 50));
  const elapsed2 = tracker.elapsedMs();

  assertEqual(elapsed1, elapsed2, 'elapsed should not increase after stop');
  assertEqual(tracker.isActive(), false, 'should not be active after stop');
  console.log('✓ testStopFreezesElapsed');
}

function testRestart() {
  const tracker = new SessionDurationTracker();
  tracker.start();
  tracker.stop();
  tracker.start(); // restart
  assert(tracker.isActive(), 'should be active after restart');
  tracker.stop();
  console.log('✓ testRestart');
}

function testReset() {
  const tracker = new SessionDurationTracker();
  tracker.start();
  tracker.stop();
  tracker.reset();
  assertEqual(tracker.isActive(), false, 'should not be active after reset');
  assertEqual(tracker.elapsedMs(), 0, 'elapsed should be 0 after reset');
  console.log('✓ testReset');
}

async function testPauseResume() {
  const tracker = new SessionDurationTracker();
  tracker.start();
  await new Promise(r => setTimeout(r, 50));
  tracker.pause();

  const pausedAt = tracker.elapsedMs();
  await new Promise(r => setTimeout(r, 50));
  // elapsed should not increase while paused
  const stillPaused = tracker.elapsedMs();
  assertEqual(pausedAt, stillPaused, 'elapsed should not increase while paused');

  tracker.resume();
  await new Promise(r => setTimeout(r, 50));
  const afterResume = tracker.elapsedMs();
  assert(afterResume > pausedAt, 'elapsed should increase after resume');
  tracker.stop();
  console.log('✓ testPauseResume');
}

async function testFormattedDuration() {
  const tracker = new SessionDurationTracker();
  tracker.start();
  await new Promise(r => setTimeout(r, 10));
  tracker.stop();
  const fmt = tracker.formattedDuration();
  assert(typeof fmt === 'string' && fmt.length > 0, 'formatted duration should be a non-empty string');
  console.log('✓ testFormattedDuration:', fmt);
}

function testFormattedDurationSeconds() {
  const tracker = new SessionDurationTracker();
  // Simulate 90 seconds
  const formatted = (tracker as unknown as { formatMs: (ms: number) => string }).formatMs(90_000);
  assert(formatted.includes('1m'), 'should include minutes for 90s');
  console.log('✓ testFormattedDurationSeconds');
}

function testFormattedDurationHours() {
  const tracker = new SessionDurationTracker();
  const formatted = (tracker as unknown as { formatMs: (ms: number) => string }).formatMs(3_700_000);
  assert(formatted.includes('1h'), 'should include hours for 3700s');
  console.log('✓ testFormattedDurationHours');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testInitialNotStarted();
    await testStartAndElapsed();
    await testStopFreezesElapsed();
    testRestart();
    testReset();
    await testPauseResume();
    await testFormattedDuration();
    testFormattedDurationSeconds();
    testFormattedDurationHours();
    console.log('\n✅ All SessionDurationTracker tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
