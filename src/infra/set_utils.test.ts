import { describe, it, expect } from 'vitest';
import { difference, intersects, every, union } from './set_utils';

describe('difference', () => {
  it('a-minus-b', () => {
    const a = new Set([1, 2, 3]);
    const b = new Set([2, 3, 4]);
    expect(difference(a, b)).toEqual(new Set([1]));
  });
  it('empty-result-when-b-superset', () => {
    const a = new Set([1, 2]);
    const b = new Set([1, 2, 3]);
    expect(difference(a, b).size).toBe(0);
  });
  it('all-in-result-when-b-empty', () => {
    const a = new Set([1, 2, 3]);
    expect(difference(a, new Set())).toEqual(a);
  });
  it('empty-a-empty-result', () => {
    expect(difference(new Set(), new Set([1, 2]))).toEqual(new Set());
  });
  it('strings', () => {
    const a = new Set(['a', 'b', 'c']);
    const b = new Set(['b', 'c', 'd']);
    expect(difference(a, b)).toEqual(new Set(['a']));
  });
});

describe('intersects', () => {
  it('overlapping', () => {
    expect(intersects(new Set([1, 2]), new Set([2, 3]))).toBe(true);
  });
  it('non-overlapping', () => {
    expect(intersects(new Set([1, 2]), new Set([3, 4]))).toBe(false);
  });
  it('empty-a', () => {
    expect(intersects(new Set(), new Set([1]))).toBe(false);
  });
  it('empty-b', () => {
    expect(intersects(new Set([1]), new Set())).toBe(false);
  });
  it('both-empty', () => {
    expect(intersects(new Set(), new Set())).toBe(false);
  });
});

describe('every', () => {
  it('subset-true', () => {
    const a = new Set([1, 2]);
    const b = new Set([1, 2, 3]);
    expect(every(a, b)).toBe(true);
  });
  it('not-subset-false', () => {
    const a = new Set([1, 4]);
    const b = new Set([1, 2, 3]);
    expect(every(a, b)).toBe(false);
  });
  it('empty-a-true', () => {
    expect(every(new Set(), new Set([1, 2]))).toBe(true);
  });
  it('equal-sets-true', () => {
    const s = new Set([1, 2, 3]);
    expect(every(s, s)).toBe(true);
  });
});

describe('union', () => {
  it('combines-both', () => {
    const a = new Set([1, 2]);
    const b = new Set([2, 3]);
    expect(union(a, b)).toEqual(new Set([1, 2, 3]));
  });
  it('deduplicates', () => {
    const a = new Set([1, 2, 2]);
    const b = new Set([2, 2, 3]);
    expect(union(a, b).size).toBe(3);
  });
  it('empty-a', () => {
    const b = new Set([1, 2]);
    expect(union(new Set(), b)).toEqual(b);
  });
  it('empty-b', () => {
    const a = new Set([1, 2]);
    expect(union(a, new Set())).toEqual(a);
  });
});
