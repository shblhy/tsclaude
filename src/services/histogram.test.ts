import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Histogram } from './histogram.ts';

describe('Histogram', () => {
  it('starts with zero counts', () => {
    const h = new Histogram([10, 50, 100]);
    assert.equal(h.getTotal(), 0);
  });

  it('records values into correct buckets', () => {
    const h = new Histogram([10, 50, 100]);
    h.record(5);   // bucket 0: <=10
    h.record(25);  // bucket 1: <=50
    h.record(75);  // bucket 2: <=100
    h.record(200); // bucket 3: >100
    const buckets = h.getBuckets();
    assert.equal(buckets[0].count, 1);
    assert.equal(buckets[1].count, 1);
    assert.equal(buckets[2].count, 1);
    assert.equal(buckets[3].count, 1);
  });

  it('getTotal returns all recorded values', () => {
    const h = new Histogram([100]);
    h.record(50);
    h.record(200);
    assert.equal(h.getTotal(), 2);
  });

  it('percentage sums to 100', () => {
    const h = new Histogram([10, 100]);
    h.record(5);
    h.record(50);
    h.record(200);
    const total = h.getBuckets().reduce((s, b) => s + b.percentage, 0);
    assert.ok(Math.abs(total - 100) < 0.001);
  });

  it('getPercentile returns boundary value', () => {
    const h = new Histogram([10, 50, 100, 500]);
    for (let i = 0; i < 100; i++) h.record(i * 5);
    const p50 = h.getPercentile(50);
    assert.ok(p50 > 0);
  });

  it('reset clears all data', () => {
    const h = new Histogram([10, 100]);
    h.record(5);
    h.reset();
    assert.equal(h.getTotal(), 0);
    h.getBuckets().forEach(b => assert.equal(b.count, 0));
  });
});
