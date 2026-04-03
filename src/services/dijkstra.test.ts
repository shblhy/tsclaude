import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { dijkstra, reconstructPath } from './dijkstra.ts';

function buildGraph(edges: [string, string, number][]): Map<string, {to:string;weight:number}[]> {
  const g = new Map<string, {to:string;weight:number}[]>();
  for (const [from, to, w] of edges) {
    if (!g.has(from)) g.set(from, []);
    if (!g.has(to)) g.set(to, []);
    g.get(from)!.push({ to, weight: w });
  }
  return g;
}

describe('dijkstra', () => {
  it('computes shortest distances', () => {
    const g = buildGraph([
      ['A', 'B', 4], ['A', 'C', 2],
      ['C', 'B', 1], ['B', 'D', 5],
      ['C', 'D', 8], ['D', 'E', 2],
    ]);
    const { distances } = dijkstra(g, 'A');
    assert.equal(distances.get('A'), 0);
    assert.equal(distances.get('B'), 3); // A->C->B = 3
    assert.equal(distances.get('C'), 2);
    assert.equal(distances.get('D'), 8); // A->C->B->D = 8
  });

  it('unreachable node has Infinity distance', () => {
    const g = buildGraph([['A', 'B', 1]]);
    g.set('C', []); // isolated
    const { distances } = dijkstra(g, 'A');
    assert.equal(distances.get('C'), Infinity);
  });

  it('single node graph', () => {
    const g = new Map([['A', []]]);
    const { distances } = dijkstra(g, 'A');
    assert.equal(distances.get('A'), 0);
  });
});

describe('reconstructPath', () => {
  it('reconstructs correct path', () => {
    const g = buildGraph([
      ['A', 'B', 4], ['A', 'C', 2],
      ['C', 'B', 1], ['B', 'D', 5],
    ]);
    const { previous } = dijkstra(g, 'A');
    const path = reconstructPath(previous, 'A', 'D');
    assert.deepEqual(path, ['A', 'C', 'B', 'D']);
  });

  it('returns null for unreachable target', () => {
    const g = buildGraph([['A', 'B', 1]]);
    g.set('C', []);
    const { previous } = dijkstra(g, 'A');
    assert.equal(reconstructPath(previous, 'A', 'C'), null);
  });
});
