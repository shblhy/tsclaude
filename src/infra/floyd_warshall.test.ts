import { describe, it } from 'node:test';
import assert from 'node:assert';
import { FloydWarshall } from './floyd_warshall';

describe('FloydWarshall', () => {
  it('should find all pairs shortest paths', () => {
    const graph = new Map([
      ['A', new Map([['B', 3], ['C', 8]])],
      ['B', new Map([['D', 1]])],
      ['C', new Map([['B', 4]])],
      ['D', new Map()]
    ]);

    const result = FloydWarshall.allPairsShortestPaths(graph);
    assert.strictEqual(result.get('A')!.get('D'), 4);
    assert.strictEqual(result.get('A')!.get('B'), 3);
    assert.strictEqual(result.get('C')!.get('D'), 5);
  });

  it('should find shortest path between two nodes', () => {
    const graph = new Map([
      ['A', new Map([['B', 1], ['C', 4]])],
      ['B', new Map([['C', 2]])],
      ['C', new Map()]
    ]);

    const distance = FloydWarshall.shortestPath(graph, 'A', 'C');
    assert.strictEqual(distance, 3);
  });

  it('should handle disconnected nodes', () => {
    const graph = new Map([
      ['A', new Map([['B', 1]])],
      ['B', new Map()],
      ['C', new Map()]
    ]);

    const distance = FloydWarshall.shortestPath(graph, 'A', 'C');
    assert.strictEqual(distance, Infinity);
  });

  it('should handle self loops', () => {
    const graph = new Map([
      ['A', new Map([['A', 0], ['B', 1]])],
      ['B', new Map([['B', 0]])]
    ]);

    const result = FloydWarshall.allPairsShortestPaths(graph);
    assert.strictEqual(result.get('A')!.get('A'), 0);
    assert.strictEqual(result.get('B')!.get('B'), 0);
  });
});
