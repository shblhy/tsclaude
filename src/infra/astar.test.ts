import { describe, it } from 'node:test';
import assert from 'node:assert';
import { AStar } from './astar';

describe('AStar', () => {
  it('should find optimal path with heuristic', () => {
    const graph = new Map([
      ['A', [{ node: 'B', cost: 1 }, { node: 'C', cost: 4 }]],
      ['B', [{ node: 'D', cost: 2 }]],
      ['C', [{ node: 'D', cost: 1 }]],
      ['D', []]
    ]);

    const heuristic = (node: string) => {
      const h: Record<string, number> = { A: 3, B: 2, C: 1, D: 0 };
      return h[node] || 0;
    };

    const result = AStar.findPath(graph, 'A', 'D', heuristic);
    assert.strictEqual(result.cost, 3);
    assert.deepStrictEqual(result.path, ['A', 'B', 'D']);
  });

  it('should handle unreachable goal', () => {
    const graph = new Map([
      ['A', [{ node: 'B', cost: 1 }]],
      ['B', []],
      ['C', []]
    ]);

    const heuristic = () => 0;
    const result = AStar.findPath(graph, 'A', 'C', heuristic);
    assert.strictEqual(result.cost, Infinity);
    assert.deepStrictEqual(result.path, []);
  });

  it('should find path with zero heuristic', () => {
    const graph = new Map([
      ['A', [{ node: 'B', cost: 2 }]],
      ['B', [{ node: 'C', cost: 3 }]],
      ['C', []]
    ]);

    const heuristic = () => 0;
    const result = AStar.findPath(graph, 'A', 'C', heuristic);
    assert.strictEqual(result.cost, 5);
    assert.deepStrictEqual(result.path, ['A', 'B', 'C']);
  });

  it('should handle start equals goal', () => {
    const graph = new Map([['A', []]]);
    const heuristic = () => 0;
    const result = AStar.findPath(graph, 'A', 'A', heuristic);
    assert.strictEqual(result.cost, 0);
    assert.deepStrictEqual(result.path, ['A']);
  });
});
