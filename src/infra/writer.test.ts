/**
 * Writer 测试
 *
 * 运行: npx tsx src/infra/writer.test.ts
 */

import { Writer } from './writer.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testOf() {
  const writer = Writer.of(42, ['init']);
  const [value, log] = writer.run();
  assert(value === 42, 'should have value');
  assert(log.length === 1 && log[0] === 'init', 'should have log');
  console.log('✓ testOf');
}

function testTell() {
  const writer = Writer.tell(['log1', 'log2']);
  const [, log] = writer.run();
  assert(log.length === 2, 'should have logs');
  assert(log[0] === 'log1' && log[1] === 'log2', 'should have correct logs');
  console.log('✓ testTell');
}

function testRun() {
  const writer = Writer.of(100, ['start']);
  const [value, log] = writer.run();
  assert(value === 100, 'should return value');
  assert(log[0] === 'start', 'should return log');
  console.log('✓ testRun');
}

function testMap() {
  const writer = Writer.of(10, ['init']);
  const mapped = writer.map(x => x * 2);
  const [value, log] = mapped.run();
  assert(value === 20, 'should transform value');
  assert(log[0] === 'init', 'should preserve log');
  console.log('✓ testMap');
}

function testFlatMap() {
  const writer = Writer.of(10, ['step1']);
  const result = writer.flatMap(x =>
    Writer.of(x * 2, ['step2'])
  );
  const [value, log] = result.run();
  assert(value === 20, 'should chain values');
  assert(log.length === 2, 'should combine logs');
  assert(log[0] === 'step1' && log[1] === 'step2', 'should have both logs');
  console.log('✓ testFlatMap');
}

function testExecWriter() {
  const writer = Writer.of(42, ['log1', 'log2']);
  const log = writer.execWriter();
  assert(log.length === 2, 'should return only log');
  assert(log[0] === 'log1', 'should have correct log');
  console.log('✓ testExecWriter');
}

function testEvalWriter() {
  const writer = Writer.of(42, ['log1', 'log2']);
  const value = writer.evalWriter();
  assert(value === 42, 'should return only value');
  console.log('✓ testEvalWriter');
}

testOf();
testTell();
testRun();
testMap();
testFlatMap();
testExecWriter();
testEvalWriter();

console.log('✅ All tests passed');
