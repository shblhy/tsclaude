import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ObservableState } from './observable_state.ts';

describe('ObservableState', () => {
  it('initializes with given value', () => {
    const state = new ObservableState(42);
    assert.equal(state.get(), 42);
  });

  it('notifies subscriber on set', () => {
    const state = new ObservableState('initial');
    const history: string[] = [];
    state.subscribe((val) => history.push(val));
    state.set('updated');
    assert.deepEqual(history, ['updated']);
  });

  it('does not notify when value is same', () => {
    const state = new ObservableState(10);
    let calls = 0;
    state.subscribe(() => calls++);
    state.set(10);
    assert.equal(calls, 0);
  });

  it('unsubscribe stops notifications', () => {
    const state = new ObservableState(0);
    const received: number[] = [];
    const unsub = state.subscribe((v) => received.push(v));
    state.set(1);
    unsub();
    state.set(2);
    assert.deepEqual(received, [1]);
  });

  it('multiple subscribers all receive updates', () => {
    const state = new ObservableState(false);
    const a: boolean[] = [];
    const b: boolean[] = [];
    state.subscribe((v) => a.push(v));
    state.subscribe((v) => b.push(v));
    state.set(true);
    assert.deepEqual(a, [true]);
    assert.deepEqual(b, [true]);
  });

  it('update applies a transform function', () => {
    const state = new ObservableState(5);
    state.update((n) => n * 2);
    assert.equal(state.get(), 10);
  });
});
