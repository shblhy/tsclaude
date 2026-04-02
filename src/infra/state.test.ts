/**
 * State 测试
 *
 * 运行: npx tsx src/infra/state.test.ts
 */

import { State } from './state.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testGet() {
  const state = State.get<number>();
  const [value, newState] = state.run(42);
  assert(value === 42, 'should get state as value');
  assert(newState === 42, 'should preserve state');
  console.log('✓ testGet');
}

function testPut() {
  const state = State.put(100);
  const [, newState] = state.run(42);
  assert(newState === 100, 'should set new state');
  console.log('✓ testPut');
}

function testModify() {
  const state = State.modify<number>(x => x * 2);
  const [, newState] = state.run(10);
  assert(newState === 20, 'should modify state');
  console.log('✓ testModify');
}

function testRun() {
  const state = new State<number, string>(s => [`value: ${s}`, s + 1]);
  const [value, newState] = state.run(5);
  assert(value === 'value: 5', 'should return value');
  assert(newState === 6, 'should return new state');
  console.log('✓ testRun');
}

function testMap() {
  const state = new State<number, number>(s => [s * 2, s + 1]);
  const mapped = state.map(x => x.toString());
  const [value, newState] = mapped.run(5);
  assert(value === '10', 'should transform value');
  assert(newState === 6, 'should preserve state transformation');
  console.log('✓ testMap');
}

function testFlatMap() {
  const state = State.get<number>();
  const result = state.flatMap(x =>
    new State<number, number>(s => [x + s, s * 2])
  );
  const [value, newState] = result.run(5);
  assert(value === 10, 'should chain computations');
  assert(newState === 10, 'should thread state');
  console.log('✓ testFlatMap');
}

function testEvalState() {
  const state = new State<number, string>(s => [`result: ${s}`, s + 1]);
  const value = state.evalState(10);
  assert(value === 'result: 10', 'should return only value');
  console.log('✓ testEvalState');
}

function testExecState() {
  const state = new State<number, string>(s => [`result: ${s}`, s + 1]);
  const newState = state.execState(10);
  assert(newState === 11, 'should return only state');
  console.log('✓ testExecState');
}

testGet();
testPut();
testModify();
testRun();
testMap();
testFlatMap();
testEvalState();
testExecState();

console.log('✅ All tests passed');
