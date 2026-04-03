import { describe, it } from 'node:test';
import assert from 'node:assert';
import { DisjointSet } from './disjoint_set';

describe('DisjointSet', () => {
  it('should initialize with separate components', () => {
    const ds = new DisjointSet(5);
    assert.strictEqual(ds.getComponentCount(), 5);
  });

  it('should union two elements', () => {
    const ds = new DisjointSet(5);
    ds.union(0, 1);
    assert.strictEqual(ds.isConnected(0, 1), true);
    assert.strictEqual(ds.getComponentCount(), 4);
  });

  it('should find root with path compression', () => {
    const ds = new DisjointSet(5);
    ds.union(0, 1);
    ds.union(1, 2);
    assert.strictEqual(ds.find(0), ds.find(2));
  });

  it('should handle multiple unions', () => {
    const ds = new DisjointSet(6);
    ds.union(0, 1);
    ds.union(2, 3);
    ds.union(4, 5);
    assert.strictEqual(ds.getComponentCount(), 3);
    assert.strictEqual(ds.isConnected(0, 1), true);
    assert.strictEqual(ds.isConnected(2, 3), true);
    assert.strictEqual(ds.isConnected(0, 2), false);
  });

  it('should merge components', () => {
    const ds = new DisjointSet(6);
    ds.union(0, 1);
    ds.union(2, 3);
    ds.union(1, 3);
    assert.strictEqual(ds.isConnected(0, 3), true);
    assert.strictEqual(ds.getComponentCount(), 3);
  });
});
