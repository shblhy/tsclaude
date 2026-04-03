import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Prim } from './prim';

describe('Prim', () => {
  it('should find minimum spanning tree', () => {
    const graph = new Map([
      ['A', [{ node: 'B', weight: 4 }, { node: 'C', weight: 2 }]],
      ['B', [{ node: 'A', weight: 4 }, { node: 'C', weight: 1 }, { node: 'D', weight: 5 }]],
      ['C', [{ node: 'A', weight: 2 }, { node: 'B', weight: 1 }, { node: 'D', weight: 8 }]],
      ['D', [{ node: 'B', weight: 5 }, { node: 'C', weight: 8 }]]
    ]);

    const mst = Prim.findMST(graph, 'A');
    assert.strictEqual(mst.length, 3);
    assert.strictEqual(Prim.getMSTWeight(graph, 'A'), 8);
  });

  it('should handle single node', () => {
    const graph = new Map([['A', []]]);
    const mst = Prim.findMST(graph, 'A');
    assert.strictEqual(mst.length, 0);
    assert.strictEqual(Prim.getMSTWeight(graph, 'A'), 0);
  });

  it('should handle two nodes', () => {
    const graph = new Map([
      ['A', [{ node: 'B', weight: 5 }]],
      ['B', [{ node: 'A', weight: 5 }]]
    ]);

    const mst = Prim.findMST(graph, 'A');
    assert.strictEqual(mst.length, 1);
    assert.strictEqual(mst[0].weight, 5);
  });

  it('should select minimum weight edges', () => {
    const graph = new Map([
      ['A', [{ node: 'B', weight: 10 }, { node: 'C', weight: 1 }]],
      ['B', [{ node: 'A', weight: 10 }, { node: 'C', weight: 2 }]],
      ['C', [{ node: 'A', weight: 1 }, { node: 'B', weight: 2 }]]
    ]);

    const mst = Prim.findMST(graph, 'A');
    assert.strictEqual(Prim.getMSTWeight(graph, 'A'), 3);
  });

  it('should work from different start nodes', () => {
    const graph = new Map([
      ['A', [{ node: 'B', weight: 1 }]],
      ['B', [{ node: 'A', weight: 1 }, { node: 'C', weight: 2 }]],
      ['C', [{ node: 'B', weight: 2 }]]
    ]);

    const mstA = Prim.getMSTWeight(graph, 'A');
    const mstB = Prim.getMSTWeight(graph, 'B');
    assert.strictEqual(mstA, 3);
    assert.strictEqual(mstB, 3);
  });
});
