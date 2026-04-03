import { describe, it } from 'node:test';
import assert from 'node:assert';
import { State } from './state.js';

describe('State', () => {
  it('should get current state', () => {
    const state = State.get<number>();
    assert.deepStrictEqual(state.run(42), [42, 42]);
  });

  it('should set new state', () => {
    const state = State.put(100);
    assert.deepStrictEqual(state.run(42), [undefined, 100]);
  });

  it('should modify state', () => {
    const state = State.modify<number>(x => x * 2);
    assert.deepStrictEqual(state.run(21), [undefined, 42]);
  });

  it('should map value', () => {
    const state = State.get<number>().map(x => x * 2);
    assert.deepStrictEqual(state.run(21), [42, 21]);
  });

  it('should flat map state', () => {
    const state = State.get<number>()
      .flatMap(x => State.put(x * 2))
      .flatMap(() => State.get());
    assert.deepStrictEqual(state.run(21), [42, 42]);
  });

  it('should evaluate and return value', () => {
    const state = State.get<number>().map(x => x * 2);
    assert.strictEqual(state.evalState(21), 42);
  });

  it('should execute and return state', () => {
    const state = State.put(100);
    assert.strictEqual(state.execState(42), 100);
  });
});
