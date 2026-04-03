import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SlidingWindowCounter } from './sliding_window_counter.ts';

describe('SlidingWindowCounter', () => {
  it('starts at zero', () => {
    const counter = new SlidingWindowCounter(1000);
    assert.equal(counter.getCount(), 0);
  });

  it('counts recorded events', () => {
    const counter = new SlidingWindowCounter(1000);
    const now = Date.now();
    counter.record(1, now);
    counter.record(2, now + 100);
    assert.equal(counter.getCount(now + 200), 3);
  });

  it('evicts old entries outside window', () => {
    const counter = new SlidingWindowCounter(500);
    const now = 1000;
    counter.record(5, now);
    counter.record(3, now + 600);
    assert.equal(counter.getCount(now + 600), 3);
  });

  it('isExceeded returns true when at or above limit', () => {
    const counter = new SlidingWindowCounter(1000);
    const now = Date.now();
    counter.record(10, now);
    assert.equal(counter.isExceeded(10, now), true);
    assert.equal(counter.isExceeded(11, now), false);
  });

  it('reset clears all entries', () => {
    const counter = new SlidingWindowCounter(1000);
    counter.record(5);
    counter.reset();
    assert.equal(counter.getCount(), 0);
  });

  it('getEntryCount tracks number of record calls', () => {
    const counter = new SlidingWindowCounter(1000);
    const now = Date.now();
    counter.record(1, now);
    counter.record(1, now + 100);
    assert.equal(counter.getEntryCount(now + 200), 2);
  });
});
