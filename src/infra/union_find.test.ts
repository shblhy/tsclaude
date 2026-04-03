import { describe, it } from 'node:test';
import assert from 'node:assert';
import { UnionFind } from './union_find';

describe('UnionFind', () => {
  it('should initialize with separate sets', () => {
    const uf = new UnionFind(5);
    assert.strictEqual(uf.find(0), 0);
    assert.strictEqual(uf.find(1), 1);
    assert.strictEqual(uf.connected(0, 1), false);
  });

  it('should union two sets', () => {
    const uf = new UnionFind(5);
    uf.union(0, 1);
    assert.strictEqual(uf.connected(0, 1), true);
  });

  it('should handle transitive connections', () => {
    const uf = new UnionFind(5);
    uf.union(0, 1);
    uf.union(1, 2);
    assert.strictEqual(uf.connected(0, 2), true);
  });

  it('should count components', () => {
    const uf = new UnionFind(5);
    assert.strictEqual(uf.count(), 5);
    uf.union(0, 1);
    assert.strictEqual(uf.count(), 4);
    uf.union(2, 3);
    assert.strictEqual(uf.count(), 3);
    uf.union(0, 2);
    assert.strictEqual(uf.count(), 2);
  });

  it('should handle union of already connected elements', () => {
    const uf = new UnionFind(3);
    uf.union(0, 1);
    const count = uf.count();
    uf.union(0, 1);
    assert.strictEqual(uf.count(), count);
  });
});
