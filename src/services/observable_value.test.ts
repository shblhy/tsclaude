import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ObservableValue } from './observable_value.ts';

describe('ObservableValue', () => {
  it('should hold and return initial value', () => {
    const obs = new ObservableValue(42);
    assert.equal(obs.get(), 42);
  });

  it('should notify subscribers on value change', () => {
    const obs = new ObservableValue(0);
    const changes: number[] = [];
    obs.subscribe((val) => changes.push(val));
    obs.set(1);
    obs.set(2);
    assert.deepEqual(changes, [1, 2]);
  });

  it('should not notify when value unchanged', () => {
    const obs = new ObservableValue('hello');
    let count = 0;
    obs.subscribe(() => count++);
    obs.set('hello');
    assert.equal(count, 0);
  });

  it('should allow unsubscribing', () => {
    const obs = new ObservableValue(0);
    const calls: number[] = [];
    const unsub = obs.subscribe((v) => calls.push(v));
    obs.set(1);
    unsub();
    obs.set(2);
    assert.deepEqual(calls, [1]);
  });

  it('should support multiple subscribers', () => {
    const obs = new ObservableValue(0);
    const a: number[] = [];
    const b: number[] = [];
    obs.subscribe((v) => a.push(v));
    obs.subscribe((v) => b.push(v));
    obs.set(5);
    assert.deepEqual(a, [5]);
    assert.deepEqual(b, [5]);
  });

  it('should map to derived observable', () => {
    const obs = new ObservableValue(3);
    const doubled = obs.map((v) => v * 2);
    assert.equal(doubled.get(), 6);
    obs.set(5);
    assert.equal(doubled.get(), 10);
  });
});
