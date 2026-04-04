import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DominatorTree } from './dominator_tree.js';

describe('DominatorTree', () => {
  it('computes dominators for simple chain', () => {
    // 0 -> 1 -> 2 -> 3
    const dt = new DominatorTree(4, 0);
    dt.addEdge(0, 1);
    dt.addEdge(1, 2);
    dt.addEdge(2, 3);
    dt.build();
    assert.equal(dt.idom(1), 0);
    assert.equal(dt.idom(2), 1);
    assert.equal(dt.idom(3), 2);
  });

  it('computes dominators with branch', () => {
    // 0 -> 1, 0 -> 2, 1 -> 3, 2 -> 3
    const dt = new DominatorTree(4, 0);
    dt.addEdge(0, 1);
    dt.addEdge(0, 2);
    dt.addEdge(1, 3);
    dt.addEdge(2, 3);
    dt.build();
    // node 3 is dominated by 0 (not by 1 or 2 since there are two paths)
    assert.equal(dt.idom(3), 0);
    assert.equal(dt.idom(1), 0);
    assert.equal(dt.idom(2), 0);
  });

  it('handles direct edge to entry', () => {
    const dt = new DominatorTree(2, 0);
    dt.addEdge(0, 1);
    dt.build();
    assert.equal(dt.idom(1), 0);
    assert.equal(dt.idom(0), 0); // root dominates itself
  });

  it('checks dominance relationship', () => {
    // 0 -> 1 -> 2
    const dt = new DominatorTree(3, 0);
    dt.addEdge(0, 1);
    dt.addEdge(1, 2);
    dt.build();
    assert.equal(dt.dominates(0, 2), true);
    assert.equal(dt.dominates(2, 0), false);
    assert.equal(dt.dominates(1, 2), true);
  });
});
