import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MedianFinder } from './median_finder.ts';

describe('MedianFinder', () => {
  it('throws when no elements', () => {
    const mf = new MedianFinder();
    assert.throws(() => mf.getMedian());
  });

  it('returns single element', () => {
    const mf = new MedianFinder();
    mf.add(5);
    assert.equal(mf.getMedian(), 5);
  });

  it('returns average for even count', () => {
    const mf = new MedianFinder();
    mf.add(1);
    mf.add(3);
    assert.equal(mf.getMedian(), 2);
  });

  it('returns middle for odd count', () => {
    const mf = new MedianFinder();
    mf.add(3); mf.add(1); mf.add(5);
    assert.equal(mf.getMedian(), 3);
  });

  it('handles stream in sorted order', () => {
    const mf = new MedianFinder();
    [1, 2, 3, 4, 5].forEach(n => mf.add(n));
    assert.equal(mf.getMedian(), 3);
  });

  it('handles stream in reverse order', () => {
    const mf = new MedianFinder();
    [5, 4, 3, 2, 1].forEach(n => mf.add(n));
    assert.equal(mf.getMedian(), 3);
  });

  it('count tracks total elements', () => {
    const mf = new MedianFinder();
    mf.add(1); mf.add(2); mf.add(3);
    assert.equal(mf.count, 3);
  });

  it('handles duplicates', () => {
    const mf = new MedianFinder();
    mf.add(5); mf.add(5); mf.add(5);
    assert.equal(mf.getMedian(), 5);
  });
});
