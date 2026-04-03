import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Dijkstra } from './dijkstra';

describe('Dijkstra', () => {
  it('should find shortest path', () => {
    const graph = new Map([
      ['A', [{ node: 'B', weight: 4 }, { node: 'C', weight: 2 }]],
      ['B', [{ node: 'D', weight: 5 }]],
      ['C', [{ node: 'B', weight: 1 }, { node: 'D', weight: 8 }]],
      ['D', []]
    ]);

    const result = Dijkstra.shortestPath(graph, 'A', 'D');
    assert.strictEqual(result.distance, 8);
    assert.deepStrictEqual(result.path, ['A', 'C', 'B', 'D']);
  });

  it('should handle unreachable nodes', () => {
    const graph = new Map([
      ['A', [{ node: 'B', weight: 1 }]],
      ['B', []],
      ['C', []]
    ]);

    const result = Dijkstra.shortestPath(graph, 'A', 'C');
    assert.strictEqual(result.distance, Infinity);
    assert.deepStrictEqual(result.path, []);
  });

  it('should find all shortest paths from start', () => {
    const graph = new Map([
      ['A', [{ node: 'B', weight: 1 }, { node: 'C', weight: 4 }]],
      ['B', [{ node: 'C', weight: 2 }]],
      ['C', []]
    ]);

    const distances = Dijkstra.allShortestPaths(graph, 'A');
    assert.strictEqual(distances.get('A'), 0);
    assert.strictEqual(distances.get('B'), 1);
    assert.strictEqual(distances.get('C'), 3);
  });

  it('should handle single node', () => {
    const graph = new Map([['A', []]]);
    const result = Dijkstra.shortestPath(graph, 'A', 'A');
    assert.strictEqual(result.distance, 0);
    assert.deepStrictEqual(result.path, ['A']);
  });
});
