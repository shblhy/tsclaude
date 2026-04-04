import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BipartiteMatching } from './bipartite_matching.js';

describe('BipartiteMatching', () => {
  it('finds maximum matching', () => {
    // Left: 0,1,2  Right: 0,1,2
    const bm = new BipartiteMatching(3, 3);
    bm.addEdge(0, 0);
    bm.addEdge(0, 1);
    bm.addEdge(1, 1);
    bm.addEdge(2, 2);
    assert.equal(bm.maxMatching(), 3);
  });

  it('handles no edges', () => {
    const bm = new BipartiteMatching(3, 3);
    assert.equal(bm.maxMatching(), 0);
  });

  it('handles partial matching', () => {
    const bm = new BipartiteMatching(3, 2);
    bm.addEdge(0, 0);
    bm.addEdge(1, 0);
    bm.addEdge(2, 1);
    assert.equal(bm.maxMatching(), 2);
  });

  it('returns matched pairs', () => {
    const bm = new BipartiteMatching(2, 2);
    bm.addEdge(0, 0);
    bm.addEdge(1, 1);
    bm.maxMatching();
    const pairs = bm.getMatching();
    assert.equal(pairs.length, 2);
    assert.ok(pairs.some(([l, r]) => l === 0 && r === 0));
    assert.ok(pairs.some(([l, r]) => l === 1 && r === 1));
  });

  it('handles single node matching', () => {
    const bm = new BipartiteMatching(1, 1);
    bm.addEdge(0, 0);
    assert.equal(bm.maxMatching(), 1);
  });

  it('handles unequal partition sizes', () => {
    const bm = new BipartiteMatching(4, 2);
    bm.addEdge(0, 0);
    bm.addEdge(1, 0);
    bm.addEdge(2, 1);
    bm.addEdge(3, 1);
    assert.equal(bm.maxMatching(), 2);
  });
});
