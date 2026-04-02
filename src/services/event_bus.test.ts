/**
 * EventBus 测试
 *
 * 运行: npx tsx src/services/event_bus.test.ts
 */

import { EventBus } from './event_bus.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicPublishSubscribe() {
  const bus = new EventBus();
  let received: string[] = [];

  bus.subscribe('test', (data) => {
    received.push(data);
  });

  bus.publish('test', 'message1');
  bus.publish('test', 'message2');

  assert(received.length === 2, 'should receive all messages');
  assert(received[0] === 'message1', 'should receive first message');

  console.log('✓ testBasicPublishSubscribe');
}

function testMultipleSubscribers() {
  const bus = new EventBus();
  let count1 = 0;
  let count2 = 0;

  bus.subscribe('event', () => { count1++; });
  bus.subscribe('event', () => { count2++; });

  bus.publish('event', null);

  assert(count1 === 1, 'should call first subscriber');
  assert(count2 === 1, 'should call second subscriber');

  console.log('✓ testMultipleSubscribers');
}

function testUnsubscribe() {
  const bus = new EventBus();
  let count = 0;

  const unsubscribe = bus.subscribe('event', () => { count++; });

  bus.publish('event', null);
  assert(count === 1, 'should receive first event');

  unsubscribe();
  bus.publish('event', null);
  assert(count === 1, 'should not receive after unsubscribe');

  console.log('✓ testUnsubscribe');
}

function testOnce() {
  const bus = new EventBus();
  let count = 0;

  bus.once('event', () => { count++; });

  bus.publish('event', null);
  bus.publish('event', null);

  assert(count === 1, 'should only receive once');

  console.log('✓ testOnce');
}

function testClear() {
  const bus = new EventBus();
  let count = 0;

  bus.subscribe('event1', () => { count++; });
  bus.subscribe('event2', () => { count++; });

  bus.clear('event1');
  bus.publish('event1', null);
  bus.publish('event2', null);

  assert(count === 1, 'should only receive from event2');

  console.log('✓ testClear');
}

function testWildcard() {
  const bus = new EventBus();
  let received: string[] = [];

  bus.subscribe('*', (data) => {
    received.push(data.event);
  });

  bus.publish('event1', null);
  bus.publish('event2', null);

  assert(received.length === 2, 'should receive all events');
  assert(received[0] === 'event1', 'should receive event1');

  console.log('✓ testWildcard');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicPublishSubscribe();
    testMultipleSubscribers();
    testUnsubscribe();
    testOnce();
    testClear();
    testWildcard();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
