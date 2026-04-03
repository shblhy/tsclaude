import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { bfs, dfs, isConnected, hasCycle, connectedComponents } from './graph_bfs_dfs.ts';

function buildGraph(edges: [string, string][]): Map<string, string[]> {
  const g = new Map<string, string[]>();
  for (const [a, b] of edges) {
    if (!g.has(a)) g.set(a, []);
    if (!g.has(b)) g.set(b, []);
    g.get(a)!.push(b);
    g.get(b)!.push(a); // undirected
  }
  return g;
}

describe('bfs', () => {
  it('visits all reachable nodes', () => {
    const g = buildGraph([['A','B'],['B','C'],['A','C']]);
    const result = bfs(g, 'A');
    assert.deepEqual(result.sort(), ['A','B','C']);
  });

  it('BFS visits level by level', () => {
    const g = buildGraph([['A','B'],['A','C'],['B','D'],['C','E']]);
    const result = bfs(g, 'A');
    assert.equal(result[0], 'A');
    // B and C should come before D and E
    assert.ok(result.indexOf('B') < result.indexOf('D'));
  });
});

describe('dfs', () => {
  it('visits all reachable nodes', () => {
    const g = buildGraph([['A','B'],['B','C'],['A','D']]);
    const result = dfs(g, 'A');
    assert.deepEqual(result.sort(), ['A','B','C','D']);
  });
});

describe('isConnected', () => {
  it('returns true for connected nodes', () => {
    const g = buildGraph([['A','B'],['B','C']]);
    assert.equal(isConnected(g, 'A', 'C'), true);
  });

  it('returns false for disconnected nodes', () => {
    const g = new Map([['A', ['B']], ['B', ['A']], ['C', []]]);
    assert.equal(isConnected(g, 'A', 'C'), false);
  });
});

describe('hasCycle', () => {
  it('detects cycle', () => {
    const g = buildGraph([['A','B'],['B','C'],['C','A']]);
    assert.equal(hasCycle(g), true);
  });

  it('returns false for tree', () => {
    const g = buildGraph([['A','B'],['B','C'],['B','D']]);
    assert.equal(hasCycle(g), false);
  });
});

describe('connectedComponents', () => {
  it('finds separate components', () => {
    const g = new Map([
      ['A', ['B']], ['B', ['A']],
      ['C', ['D']], ['D', ['C']],
    ]);
    const comps = connectedComponents(g);
    assert.equal(comps.length, 2);
  });
});
