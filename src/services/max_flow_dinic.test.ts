import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Dinic } from './max_flow_dinic.js';

describe('MaxFlowDinic', () => {
  it('computes max flow in simple graph', () => {
    const g = new Dinic(4);
    g.addEdge(0, 1, 10);
    g.addEdge(0, 2, 10);
    g.addEdge(1, 3, 10);
    g.addEdge(2, 3, 10);
    g.addEdge(1, 2, 2);
    assert.equal(g.maxFlow(0, 3), 20);
  });

  it('respects capacity constraints', () => {
    const g = new Dinic(3);
    g.addEdge(0, 1, 5);
    g.addEdge(1, 2, 3);
    assert.equal(g.maxFlow(0, 2), 3);
  });

  it('handles no path', () => {
    const g = new Dinic(3);
    g.addEdge(0, 1, 5);
    // no edge from 1 to 2
    assert.equal(g.maxFlow(0, 2), 0);
  });

  it('handles single edge', () => {
    const g = new Dinic(2);
    g.addEdge(0, 1, 7);
    assert.equal(g.maxFlow(0, 1), 7);
  });

  it('handles multiple augmenting paths', () => {
    const g = new Dinic(6);
    g.addEdge(0, 1, 16); g.addEdge(0, 2, 13);
    g.addEdge(1, 2, 10); g.addEdge(1, 3, 12);
    g.addEdge(2, 1, 4);  g.addEdge(2, 4, 14);
    g.addEdge(3, 2, 9);  g.addEdge(3, 5, 20);
    g.addEdge(4, 3, 7);  g.addEdge(4, 5, 4);
    assert.equal(g.maxFlow(0, 5), 23);
  });
});
