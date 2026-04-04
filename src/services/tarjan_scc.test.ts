import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { tarjanSCC } from './tarjan_scc.js';

describe('tarjanSCC', () => {
  it('finds single SCC in cyclic graph', () => {
    // 0->1->2->0
    const adj = new Map([[0, [1]], [1, [2]], [2, [0]]]);
    const result = tarjanSCC(adj, 3);
    assert.equal(result.length, 1);
    assert.equal(result[0].sort().join(','), '0,1,2');
  });

  it('finds multiple SCCs', () => {
    // 0->1->2->0, 3->4->3
    const adj = new Map([
      [0, [1]], [1, [2]], [2, [0]],
      [3, [4]], [4, [3]],
    ]);
    const result = tarjanSCC(adj, 5);
    assert.equal(result.length, 2);
  });

  it('handles DAG (each node is its own SCC)', () => {
    const adj = new Map([[0, [1]], [1, [2]], [2, []]]);
    const result = tarjanSCC(adj, 3);
    assert.equal(result.length, 3);
  });

  it('handles self-loop', () => {
    const adj = new Map([[0, [0]], [1, []]]);
    const result = tarjanSCC(adj, 2);
    assert.equal(result.length, 2);
  });

  it('handles empty graph', () => {
    const result = tarjanSCC(new Map(), 0);
    assert.deepEqual(result, []);
  });

  it('handles complex graph', () => {
    // 0->1->2->3->1 (back edge), 0->3
    const adj = new Map([
      [0, [1, 3]],
      [1, [2]],
      [2, [3]],
      [3, [1]],
    ]);
    const result = tarjanSCC(adj, 4);
    // 1,2,3 form one SCC; 0 is its own
    assert.equal(result.length, 2);
    const sizes = result.map(s => s.length).sort((a, b) => a - b);
    assert.deepEqual(sizes, [1, 3]);
  });
});
