import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HyperLogLogSimple } from './hyperloglog_simple.js';

describe('HyperLogLogSimple', () => {
  it('estimates cardinality of small set', () => {
    const hll = new HyperLogLogSimple(10);
    for (let i = 0; i < 100; i++) hll.add(`item${i}`);
    const est = hll.estimate();
    // Should be within 20% of 100
    assert.ok(est >= 80 && est <= 120, `Expected ~100, got ${est}`);
  });

  it('returns 0 for empty', () => {
    const hll = new HyperLogLogSimple();
    assert.equal(hll.estimate(), 0);
  });

  it('duplicate elements do not inflate count', () => {
    const hll = new HyperLogLogSimple(10);
    for (let i = 0; i < 50; i++) hll.add('same');
    const est = hll.estimate();
    // Should be close to 1
    assert.ok(est <= 5, `Expected ~1, got ${est}`);
  });

  it('error rate decreases with higher precision', () => {
    const lo = new HyperLogLogSimple(4);
    const hi = new HyperLogLogSimple(14);
    assert.ok(hi.errorRate < lo.errorRate);
  });

  it('merge combines two estimates', () => {
    const h1 = new HyperLogLogSimple(12);
    const h2 = new HyperLogLogSimple(12);
    for (let i = 0; i < 100; i++) h1.add(`a${i}`);
    for (let i = 0; i < 100; i++) h2.add(`b${i}`);
    h1.merge(h2);
    const est = h1.estimate();
    // Should be in ballpark of 200 (rough estimate)
    assert.ok(est >= 100 && est <= 300, `Expected ~200, got ${est}`);
  });

  it('clear resets to 0', () => {
    const hll = new HyperLogLogSimple();
    for (let i = 0; i < 100; i++) hll.add(`x${i}`);
    hll.clear();
    assert.equal(hll.estimate(), 0);
  });

  it('larger cardinalities estimated within error bounds', () => {
    const hll = new HyperLogLogSimple(12);
    const n = 1000;
    for (let i = 0; i < n; i++) hll.add(`element${i}`);
    const est = hll.estimate();
    // Allow up to 40% error for this simplified implementation
    assert.ok(est >= n * 0.6 && est <= n * 1.4, `Expected ~${n}, got ${est}`);
  });
});
