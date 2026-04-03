import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UnionFind } from './union_find.ts';

describe('UnionFind', () => {
  it('each element is its own set initially', () => {
    const uf = new UnionFind(5);
    assert.equal(uf.count, 5);
    for (let i = 0; i < 5; i++) {
      assert.equal(uf.find(i), i);
    }
  });

  it('union merges two sets', () => {
    const uf = new UnionFind(5);
    uf.union(0, 1);
    assert.equal(uf.connected(0, 1), true);
    assert.equal(uf.count, 4);
  });

  it('connected returns false for separate sets', () => {
    const uf = new UnionFind(5);
    assert.equal(uf.connected(0, 4), false);
  });

  it('union returns false when already connected', () => {
    const uf = new UnionFind(3);
    uf.union(0, 1);
    assert.equal(uf.union(0, 1), false);
    assert.equal(uf.count, 2);
  });

  it('transitive connectivity', () => {
    const uf = new UnionFind(5);
    uf.union(0, 1);
    uf.union(1, 2);
    assert.equal(uf.connected(0, 2), true);
    assert.equal(uf.connected(0, 3), false);
  });

  it('all elements merged reduces count to 1', () => {
    const uf = new UnionFind(4);
    uf.union(0, 1);
    uf.union(2, 3);
    uf.union(0, 2);
    assert.equal(uf.count, 1);
  });

  it('size returns total element count', () => {
    const uf = new UnionFind(10);
    assert.equal(uf.size, 10);
  });
});
