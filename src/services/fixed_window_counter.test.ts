import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FixedWindowCounter } from './fixed_window_counter.ts';

describe('FixedWindowCounter', () => {
  it('starts at zero', () => {
    const c = new FixedWindowCounter(1000, 1000);
    assert.equal(c.getCount(1000), 0);
  });

  it('accumulates records within window', () => {
    const c = new FixedWindowCounter(1000, 1000);
    c.record(3, 1200);
    c.record(4, 1500);
    assert.equal(c.getCount(1800), 7);
  });

  it('resets when window expires', () => {
    const c = new FixedWindowCounter(1000, 1000);
    c.record(5, 1500);
    // move to next window
    assert.equal(c.getCount(2000), 0);
  });

  it('isExceeded works correctly', () => {
    const c = new FixedWindowCounter(1000, 0);
    c.record(10, 500);
    assert.equal(c.isExceeded(10, 500), true);
    assert.equal(c.isExceeded(11, 500), false);
  });

  it('getWindowStart and getWindowEnd are aligned', () => {
    const c = new FixedWindowCounter(1000, 1500);
    assert.equal(c.getWindowStart(), 1000);
    assert.equal(c.getWindowEnd(), 2000);
  });

  it('reset clears count and realigns window', () => {
    const c = new FixedWindowCounter(1000, 0);
    c.record(5, 500);
    c.reset(2500);
    assert.equal(c.getCount(2500), 0);
    assert.equal(c.getWindowStart(), 2000);
  });
});
