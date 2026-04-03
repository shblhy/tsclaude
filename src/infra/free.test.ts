/**
 * Free 测试
 *
 * 运行: npx tsx src/infra/free.test.ts
 */

import { Free } from './free.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

class Box<A> {
  constructor(public value: A) {}

  map<B>(fn: (a: A) => B): Box<B> {
    return new Box(fn(this.value));
  }
}

function testPure() {
  const free = Free.pure<Box<any>, number>(42);
  const result = free.fold(
    a => a,
    f => -1
  );
  assert(result === 42, 'should create pure value');
  console.log('✓ testPure');
}

function testLiftF() {
  const box = new Box(10);
  const free = Free.liftF<Box<number>, number>(box);
  const result = free.fold(
    a => -1,
    f => f.value
  );
  assert(result === 10, 'should lift functor');
  console.log('✓ testLiftF');
}

function testMapPure() {
  const free = Free.pure<Box<any>, number>(10);
  const mapped = free.map(x => x * 2);
  const result = mapped.fold(
    a => a,
    f => -1
  );
  assert(result === 20, 'should map pure value');
  console.log('✓ testMapPure');
}

function testMapImpure() {
  const box = new Box(10);
  const free = Free.liftF<Box<number>, number>(box);
  const mapped = free.map(x => x * 2);
  const result = mapped.fold(
    a => -1,
    f => f.value
  );
  assert(result === 20, 'should map impure value');
  console.log('✓ testMapImpure');
}

function testFlatMapPure() {
  const free = Free.pure<Box<any>, number>(10);
  const result = free.flatMap(x => Free.pure(x * 2));
  const value = result.fold(
    a => a,
    f => -1
  );
  assert(value === 20, 'should flatMap pure value');
  console.log('✓ testFlatMapPure');
}

function testFold() {
  const pure = Free.pure<Box<any>, number>(42);
  const pureResult = pure.fold(
    a => `pure: ${a}`,
    f => 'impure'
  );
  assert(pureResult === 'pure: 42', 'should fold pure');

  const box = new Box(10);
  const impure = Free.liftF<Box<number>, number>(box);
  const impureResult = impure.fold(
    a => 'pure',
    f => `impure: ${f.value}`
  );
  assert(impureResult === 'impure: 10', 'should fold impure');
  console.log('✓ testFold');
}

testPure();
testLiftF();
testMapPure();
testMapImpure();
testFlatMapPure();
testFold();

console.log('✅ All tests passed');
