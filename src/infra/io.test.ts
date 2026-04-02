/**
 * IO 测试
 *
 * 运行: npx tsx src/infra/io.test.ts
 */

import { IO } from './io.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testOf() {
  const io = IO.of(42);
  assert(io.run() === 42, 'should create IO with value');
  console.log('✓ testOf');
}

function testOfFunction() {
  let counter = 0;
  const io = IO.of(() => ++counter);
  assert(io.run() === 1, 'should run effect first time');
  assert(io.run() === 2, 'should run effect second time');
  console.log('✓ testOfFunction');
}

function testRun() {
  let executed = false;
  const io = new IO(() => {
    executed = true;
    return 'done';
  });
  assert(executed === false, 'should not execute before run');
  const result = io.run();
  assert(executed === true, 'should execute on run');
  assert(result === 'done', 'should return result');
  console.log('✓ testRun');
}

function testMap() {
  const io = IO.of(10);
  const mapped = io.map(x => x * 2);
  assert(mapped.run() === 20, 'should transform value');
  console.log('✓ testMap');
}

function testFlatMap() {
  const io = IO.of(10);
  const result = io.flatMap(x => IO.of(x * 2));
  assert(result.run() === 20, 'should chain IO operations');
  console.log('✓ testFlatMap');
}

function testLazyExecution() {
  let sideEffect = 0;
  const io = new IO(() => {
    sideEffect++;
    return sideEffect;
  });
  assert(sideEffect === 0, 'should not execute on creation');
  io.run();
  assert(sideEffect === 1, 'should execute on first run');
  io.run();
  assert(sideEffect === 2, 'should execute on each run');
  console.log('✓ testLazyExecution');
}

testOf();
testOfFunction();
testRun();
testMap();
testFlatMap();
testLazyExecution();

console.log('✅ All tests passed');
