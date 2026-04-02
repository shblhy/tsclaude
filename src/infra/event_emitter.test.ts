/**
 * EventEmitter 测试
 *
 * 运行: npx tsx src/infra/event_emitter.test.ts
 */

import { EventEmitter } from './event_emitter.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testBasicEmit() {
  const emitter = new EventEmitter<{ test: [string, number] }>();
  let result = '';

  emitter.on('test', (str, num) => {
    result = `${str}:${num}`;
  });

  emitter.emit('test', 'hello', 42);
  assert(result === 'hello:42', 'should emit and receive event');

  console.log('✓ testBasicEmit');
}

function testMultipleListeners() {
  const emitter = new EventEmitter<{ test: [number] }>();
  let sum = 0;

  emitter.on('test', (n) => { sum += n; });
  emitter.on('test', (n) => { sum += n * 2; });

  emitter.emit('test', 10);
  assert(sum === 30, 'should call all listeners');

  console.log('✓ testMultipleListeners');
}

function testOff() {
  const emitter = new EventEmitter<{ test: [number] }>();
  let count = 0;

  const listener = () => { count++; };
  emitter.on('test', listener);
  emitter.emit('test', 1);
  assert(count === 1, 'should call listener');

  emitter.off('test', listener);
  emitter.emit('test', 2);
  assert(count === 1, 'should not call removed listener');

  console.log('✓ testOff');
}

function testOnce() {
  const emitter = new EventEmitter<{ test: [number] }>();
  let count = 0;

  emitter.once('test', () => { count++; });
  emitter.emit('test', 1);
  emitter.emit('test', 2);
  assert(count === 1, 'should only call once');

  console.log('✓ testOnce');
}

function testRemoveAllListeners() {
  const emitter = new EventEmitter<{ test: [number]; other: [string] }>();
  let count = 0;

  emitter.on('test', () => { count++; });
  emitter.on('other', () => { count++; });

  emitter.removeAllListeners('test');
  emitter.emit('test', 1);
  emitter.emit('other', 'x');

  assert(count === 1, 'should only remove specified event listeners');

  console.log('✓ testRemoveAllListeners');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testBasicEmit();
    testMultipleListeners();
    testOff();
    testOnce();
    testRemoveAllListeners();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
