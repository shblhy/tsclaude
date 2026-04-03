import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Graph } from './graph.js';

describe('Graph', () => {
  it('should add vertex', () => {
    const graph = new Graph<string>();

    graph.addVertex('A');
    graph.addVertex('B');

    assert.strictEqual(graph.hasVertex('A'), true);
    assert.strictEqual(graph.hasVertex('B'), true);
    assert.strictEqual(graph.hasVertex('C'), false);
  });

  it('should add edge', () => {
    const graph = new Graph<string>();

    graph.addVertex('A');
    graph.addVertex('B');
    graph.addEdge('A', 'B');

    const neighbors = graph.getNeighbors('A');
    assert.ok(neighbors.includes('B'));
  });

  it('should get neighbors', () => {
    const graph = new Graph<string>();

    graph.addVertex('A');
    graph.addVertex('B');
    graph.addVertex('C');
    graph.addEdge('A', 'B');
    graph.addEdge('A', 'C');

    const neighbors = graph.getNeighbors('A');
    assert.strictEqual(neighbors.length, 2);
    assert.ok(neighbors.includes('B'));
    assert.ok(neighbors.includes('C'));
  });

  it('should get vertices', () => {
    const graph = new Graph<string>();

    graph.addVertex('A');
    graph.addVertex('B');
    graph.addVertex('C');

    const vertices = graph.getVertices();
    assert.strictEqual(vertices.length, 3);
  });

  it('should handle empty graph', () => {
    const graph = new Graph<string>();

    assert.strictEqual(graph.getVertices().length, 0);
    assert.strictEqual(graph.hasVertex('A'), false);
  });
});
