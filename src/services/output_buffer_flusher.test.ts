/**
 * OutputBufferFlusher 测试
 *
 * 运行: npx tsx src/services/output_buffer_flusher.test.ts
 */

import { OutputBufferFlusher } from './output_buffer_flusher.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function assertEqual<T>(a: T, b: T, message: string): void {
  if (a !== b) throw new Error(`Assertion failed: ${message}\n  expected: ${JSON.stringify(b)}\n  got:      ${JSON.stringify(a)}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

function testAppendAndFlush() {
  const output: string[] = [];
  const flusher = new OutputBufferFlusher({ onFlush: (data) => output.push(data) });

  flusher.append('hello ');
  flusher.append('world');
  flusher.flush();

  assertEqual(output.length, 1, 'should flush once');
  assertEqual(output[0], 'hello world', 'flushed content should be concatenated');
  console.log('✓ testAppendAndFlush');
}

function testEmptyFlushNoOp() {
  const output: string[] = [];
  const flusher = new OutputBufferFlusher({ onFlush: (data) => output.push(data) });

  flusher.flush();

  assertEqual(output.length, 0, 'empty flush should not call onFlush');
  console.log('✓ testEmptyFlushNoOp');
}

function testFlushClearsBuffer() {
  const output: string[] = [];
  const flusher = new OutputBufferFlusher({ onFlush: (data) => output.push(data) });

  flusher.append('first');
  flusher.flush();
  flusher.append('second');
  flusher.flush();

  assertEqual(output.length, 2, 'should have two flush events');
  assertEqual(output[0], 'first', 'first flush');
  assertEqual(output[1], 'second', 'second flush');
  console.log('✓ testFlushClearsBuffer');
}

function testAutoFlushOnSize() {
  const output: string[] = [];
  const flusher = new OutputBufferFlusher({
    onFlush: (data) => output.push(data),
    maxBufferSize: 10,
  });

  flusher.append('12345');      // 5 chars, not flushed
  assertEqual(output.length, 0, 'should not auto-flush yet');
  flusher.append('678901');     // total > 10, auto-flush triggered
  assert(output.length >= 1, 'should auto-flush when buffer exceeds maxBufferSize');
  console.log('✓ testAutoFlushOnSize');
}

function testBufferSize() {
  const flusher = new OutputBufferFlusher({ onFlush: () => {} });
  flusher.append('abc');
  flusher.append('def');
  assertEqual(flusher.bufferSize(), 6, 'buffer size should be 6');
  console.log('✓ testBufferSize');
}

function testBufferSizeAfterFlush() {
  const flusher = new OutputBufferFlusher({ onFlush: () => {} });
  flusher.append('abc');
  flusher.flush();
  assertEqual(flusher.bufferSize(), 0, 'buffer size should be 0 after flush');
  console.log('✓ testBufferSizeAfterFlush');
}

function testFlushCount() {
  const flusher = new OutputBufferFlusher({ onFlush: () => {} });
  flusher.append('a');
  flusher.flush();
  flusher.append('b');
  flusher.flush();
  assertEqual(flusher.flushCount(), 2, 'flush count should be 2');
  console.log('✓ testFlushCount');
}

function testReset() {
  const flusher = new OutputBufferFlusher({ onFlush: () => {} });
  flusher.append('data');
  flusher.flush();
  flusher.reset();
  assertEqual(flusher.bufferSize(), 0, 'buffer size should be 0 after reset');
  assertEqual(flusher.flushCount(), 0, 'flush count should be 0 after reset');
  console.log('✓ testReset');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testAppendAndFlush();
    testEmptyFlushNoOp();
    testFlushClearsBuffer();
    testAutoFlushOnSize();
    testBufferSize();
    testBufferSizeAfterFlush();
    testFlushCount();
    testReset();
    console.log('\n✅ All OutputBufferFlusher tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
