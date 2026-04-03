/**
 * Continuation 测试
 *
 * 运行: npx tsx src/infra/continuation.test.ts
 */

import { Continuation } from './continuation.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testOf() {
  const cont = Continuation.of<string, number>(42);
  const result = cont.run(x => `value: ${x}`);
  assert(result === 'value: 42', 'should create continuation with value');
  console.log('✓ testOf');
}

function testRun() {
  const cont = new Continuation<number, number>(k => k(10) * 2);
  const result = cont.run(x => x + 5);
  assert(result === 30, 'should run continuation with callback');
  console.log('✓ testRun');
}

function testMap() {
  const cont = Continuation.of<string, number>(10);
  const mapped = cont.map(x => x * 2);
  const result = mapped.run(x => `result: ${x}`);
  assert(result === 'result: 20', 'should transform value');
  console.log('✓ testMap');
}

function testFlatMap() {
  const cont = Continuation.of<string, number>(10);
  const result = cont.flatMap(x =>
    Continuation.of<string, number>(x * 2)
  );
  const value = result.run(x => `value: ${x}`);
  assert(value === 'value: 20', 'should chain continuations');
  console.log('✓ testFlatMap');
}

function testCallCC() {
  const cont = Continuation.callCC<number, number>(exit => {
    return Continuation.of<number, number>(10)
      .flatMap(x => {
        if (x > 5) return exit(100);
        return Continuation.of(x * 2);
      });
  });

  const result = cont.run(x => x + 1);
  assert(result === 101, 'should support early exit');
  console.log('✓ testCallCC');
}

function testCallCCNoExit() {
  const cont = Continuation.callCC<number, number>(exit => {
    return Continuation.of<number, number>(3)
      .flatMap(x => {
        if (x > 5) return exit(100);
        return Continuation.of(x * 2);
      });
  });

  const result = cont.run(x => x + 1);
  assert(result === 7, 'should continue normally without exit');
  console.log('✓ testCallCCNoExit');
}

testOf();
testRun();
testMap();
testFlatMap();
testCallCC();
testCallCCNoExit();

console.log('✅ All tests passed');
