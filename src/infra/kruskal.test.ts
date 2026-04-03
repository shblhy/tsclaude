import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Kruskal } from './kruskal';

describe('Kruskal', () => {
  it('should find minimum spanning tree', () => {
    const edges = [
      { from: 'A', to: 'B', weight: 4 },
      { from: 'A', to: 'C', weight: 2 },
      { from: 'B', to: 'C', weight: 1 },
      { from: 'B', to: 'D', weight: 5 },
      { from: 'C', to: 'D', weight: 8 }
    ];

    const mst = Kruskal.findMST(edges);
    assert.strictEqual(mst.length, 3);
    assert.strictEqual(Kruskal.getMSTWeight(edges), 8);
  });

  it('should handle single edge', () => {
    const edges = [{ from: 'A', to: 'B', weight: 5 }];
    const mst = Kruskal.findMST(edges);
    assert.strictEqual(mst.length, 1);
    assert.strictEqual(mst[0].weight, 5);
  });

  it('should exclude cycles', () => {
    const edges = [
      { from: 'A', to: 'B', weight: 1 },
      { from: 'B', to: 'C', weight: 2 },
      { from: 'C', to: 'A', weight: 3 }
    ];

    const mst = Kruskal.findMST(edges);
    assert.strictEqual(mst.length, 2);
    assert.strictEqual(Kruskal.getMSTWeight(edges), 3);
  });

  it('should handle disconnected components', () => {
    const edges = [
      { from: 'A', to: 'B', weight: 1 },
      { from: 'C', to: 'D', weight: 2 }
    ];

    const mst = Kruskal.findMST(edges);
    assert.strictEqual(mst.length, 2);
    assert.strictEqual(Kruskal.getMSTWeight(edges), 3);
  });

  it('should select minimum weight edges', () => {
    const edges = [
      { from: 'A', to: 'B', weight: 10 },
      { from: 'A', to: 'C', weight: 1 },
      { from: 'B', to: 'C', weight: 2 }
    ];

    const mst = Kruskal.findMST(edges);
    assert.strictEqual(Kruskal.getMSTWeight(edges), 3);
  });
});
