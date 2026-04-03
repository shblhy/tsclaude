import { describe, it } from 'node:test';
import assert from 'node:assert';
import { BellmanFord } from './bellman_ford';

describe('BellmanFord', () => {
  it('should find shortest path', () => {
    const edges = [
      { from: 'A', to: 'B', weight: 4 },
      { from: 'A', to: 'C', weight: 2 },
      { from: 'B', to: 'D', weight: 5 },
      { from: 'C', to: 'B', weight: 1 },
      { from: 'C', to: 'D', weight: 8 }
    ];
    const nodes = ['A', 'B', 'C', 'D'];

    const result = BellmanFord.shortestPath(edges, nodes, 'A', 'D');
    assert.strictEqual(result.distance, 8);
    assert.deepStrictEqual(result.path, ['A', 'C', 'B', 'D']);
    assert.strictEqual(result.hasNegativeCycle, false);
  });

  it('should detect negative cycle', () => {
    const edges = [
      { from: 'A', to: 'B', weight: 1 },
      { from: 'B', to: 'C', weight: -3 },
      { from: 'C', to: 'A', weight: 1 }
    ];
    const nodes = ['A', 'B', 'C'];

    const result = BellmanFord.shortestPath(edges, nodes, 'A', 'C');
    assert.strictEqual(result.hasNegativeCycle, true);
  });

  it('should handle negative weights', () => {
    const edges = [
      { from: 'A', to: 'B', weight: 5 },
      { from: 'A', to: 'C', weight: 2 },
      { from: 'C', to: 'B', weight: -4 }
    ];
    const nodes = ['A', 'B', 'C'];

    const result = BellmanFord.shortestPath(edges, nodes, 'A', 'B');
    assert.strictEqual(result.distance, -2);
    assert.deepStrictEqual(result.path, ['A', 'C', 'B']);
  });

  it('should find all shortest paths', () => {
    const edges = [
      { from: 'A', to: 'B', weight: 1 },
      { from: 'A', to: 'C', weight: 4 },
      { from: 'B', to: 'C', weight: 2 }
    ];
    const nodes = ['A', 'B', 'C'];

    const distances = BellmanFord.allShortestPaths(edges, nodes, 'A');
    assert.strictEqual(distances.get('A'), 0);
    assert.strictEqual(distances.get('B'), 1);
    assert.strictEqual(distances.get('C'), 3);
  });
});
