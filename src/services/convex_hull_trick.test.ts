import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConvexHullTrick } from './convex_hull_trick.js';

describe('ConvexHullTrick', () => {
  it('queries minimum of linear functions', () => {
    const cht = new ConvexHullTrick('min');
    // f1(x) = 2x + 1
    // f2(x) = -x + 10
    cht.addLine(2, 1);
    cht.addLine(-1, 10);
    // at x=3: f1=7, f2=7 => min=7
    assert.equal(cht.query(3), 7);
    // at x=0: f1=1, f2=10 => min=1
    assert.equal(cht.query(0), 1);
    // at x=5: f1=11, f2=5 => min=5
    assert.equal(cht.query(5), 5);
  });

  it('queries maximum of linear functions', () => {
    const cht = new ConvexHullTrick('max');
    cht.addLine(2, 1);
    cht.addLine(-1, 10);
    // at x=3: f1=7, f2=7 => max=7
    assert.equal(cht.query(3), 7);
    // at x=0: max=10
    assert.equal(cht.query(0), 10);
    // at x=5: max=11
    assert.equal(cht.query(5), 11);
  });

  it('handles single line', () => {
    const cht = new ConvexHullTrick('min');
    cht.addLine(3, -2);
    assert.equal(cht.query(4), 10);
  });

  it('handles duplicate slopes', () => {
    const cht = new ConvexHullTrick('min');
    cht.addLine(2, 5);
    cht.addLine(2, 3);  // same slope, lower intercept dominates
    assert.equal(cht.query(1), 5);  // min(7, 5) = 5
    assert.equal(cht.query(0), 3);  // min(5, 3) = 3
  });
});
