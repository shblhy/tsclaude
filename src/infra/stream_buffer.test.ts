/**
 * StreamBuffer 测试
 *
 * 运行: npx tsx src/infra/stream_buffer.test.ts
 */

import { StreamBuffer } from './stream_buffer.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testBasicWriteRead() {
  const buffer = new StreamBuffer();

  buffer.write('hello');
  buffer.write(' world');

  const chunk1 = await buffer.read();
  assert(chunk1 === 'hello', 'should read first chunk');

  const chunk2 = await buffer.read();
  assert(chunk2 === ' world', 'should read second chunk');

  console.log('✓ testBasicWriteRead');
}

async function testReadWaitsForData() {
  const buffer = new StreamBuffer();

  let readValue: string | null = null;
  const promise = buffer.read().then(v => { readValue = v; });

  await new Promise(r => setTimeout(r, 10));
  assert(readValue === null, 'should wait for data');

  buffer.write('data');
  await promise;
  assert(readValue === 'data', 'should read after write');

  console.log('✓ testReadWaitsForData');
}

async function testEnd() {
  const buffer = new StreamBuffer();

  buffer.write('chunk1');
  buffer.end();

  const chunk1 = await buffer.read();
  assert(chunk1 === 'chunk1', 'should read existing chunk');

  const chunk2 = await buffer.read();
  assert(chunk2 === null, 'should return null after end');

  console.log('✓ testEnd');
}

async function testEndWithData() {
  const buffer = new StreamBuffer();

  buffer.end('final');

  const chunk = await buffer.read();
  assert(chunk === 'final', 'should read final chunk');

  const next = await buffer.read();
  assert(next === null, 'should return null after final chunk');

  console.log('✓ testEndWithData');
}

async function testMultipleReads() {
  const buffer = new StreamBuffer();

  const promise1 = buffer.read();
  const promise2 = buffer.read();

  buffer.write('first');
  buffer.write('second');

  const result1 = await promise1;
  const result2 = await promise2;

  assert(result1 === 'first', 'should read first chunk');
  assert(result2 === 'second', 'should read second chunk');

  console.log('✓ testMultipleReads');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testBasicWriteRead();
    await testReadWaitsForData();
    await testEnd();
    await testEndWithData();
    await testMultipleReads();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
