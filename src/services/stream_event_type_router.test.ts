/**
 * StreamEventTypeRouter 测试
 *
 * 运行: npx tsx src/services/stream_event_type_router.test.ts
 */

import { StreamEventTypeRouter } from './stream_event_type_router.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function assertEqual<T>(a: T, b: T, message: string): void {
  if (a !== b) throw new Error(`Assertion failed: ${message}\n  expected: ${JSON.stringify(b)}\n  got:      ${JSON.stringify(a)}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

function testRouteTextDelta() {
  const received: unknown[] = [];
  const router = new StreamEventTypeRouter();
  router.on('content_block_delta', (e) => received.push(e));

  router.route({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'hello' } });
  assertEqual(received.length, 1, 'should route text delta');
  console.log('✓ testRouteTextDelta');
}

function testRouteToolUseStart() {
  const received: unknown[] = [];
  const router = new StreamEventTypeRouter();
  router.on('content_block_start', (e) => received.push(e));

  router.route({ type: 'content_block_start', content_block: { type: 'tool_use', id: 'toolu_01', name: 'Bash', input: {} } });
  assertEqual(received.length, 1, 'should route content_block_start');
  console.log('✓ testRouteToolUseStart');
}

function testUnregisteredEventDropped() {
  const router = new StreamEventTypeRouter();
  // No handler registered — should not throw
  router.route({ type: 'unknown_event', data: 123 });
  console.log('✓ testUnregisteredEventDropped');
}

function testMultipleHandlersForSameType() {
  const received1: unknown[] = [];
  const received2: unknown[] = [];
  const router = new StreamEventTypeRouter();
  router.on('message_delta', (e) => received1.push(e));
  router.on('message_delta', (e) => received2.push(e));

  router.route({ type: 'message_delta', usage: { output_tokens: 10 } });
  assertEqual(received1.length, 1, 'handler1 should receive event');
  assertEqual(received2.length, 1, 'handler2 should receive event');
  console.log('✓ testMultipleHandlersForSameType');
}

function testOffRemovesHandler() {
  const received: unknown[] = [];
  const router = new StreamEventTypeRouter();
  const handler = (e: unknown) => received.push(e);
  router.on('message_start', handler);
  router.off('message_start', handler);

  router.route({ type: 'message_start', message: {} });
  assertEqual(received.length, 0, 'removed handler should not be called');
  console.log('✓ testOffRemovesHandler');
}

function testRoutedEventCount() {
  const router = new StreamEventTypeRouter();
  router.on('content_block_delta', () => {});

  router.route({ type: 'content_block_delta', delta: {} });
  router.route({ type: 'content_block_delta', delta: {} });
  router.route({ type: 'message_stop' }); // no handler

  assertEqual(router.routedCount(), 2, 'only routed events with handlers should be counted');
  console.log('✓ testRoutedEventCount');
}

function testDroppedEventCount() {
  const router = new StreamEventTypeRouter();

  router.route({ type: 'ping' });
  router.route({ type: 'ping' });
  router.route({ type: 'message_stop' });

  assertEqual(router.droppedCount(), 3, 'all unhandled events should be counted as dropped');
  console.log('✓ testDroppedEventCount');
}

function testClear() {
  const received: unknown[] = [];
  const router = new StreamEventTypeRouter();
  router.on('content_block_delta', (e) => received.push(e));
  router.clear();

  router.route({ type: 'content_block_delta', delta: {} });
  assertEqual(received.length, 0, 'cleared router should not dispatch');
  console.log('✓ testClear');
}

function testWildcardHandler() {
  const received: unknown[] = [];
  const router = new StreamEventTypeRouter();
  router.onAny((e) => received.push(e));

  router.route({ type: 'content_block_delta', delta: {} });
  router.route({ type: 'message_stop' });

  assertEqual(received.length, 2, 'wildcard handler should receive all events');
  console.log('✓ testWildcardHandler');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testRouteTextDelta();
    testRouteToolUseStart();
    testUnregisteredEventDropped();
    testMultipleHandlersForSameType();
    testOffRemovesHandler();
    testRoutedEventCount();
    testDroppedEventCount();
    testClear();
    testWildcardHandler();
    console.log('\n✅ All StreamEventTypeRouter tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
