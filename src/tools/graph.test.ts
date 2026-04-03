import { test } from 'node:test';
import assert from 'node:assert';
import { Graph } from './graph.js';

(async () => {
  await test('应该添加顶点', () => {
    const graph = new Graph<string>();
    graph.addVertex('A');
    graph.addVertex('B');

    assert.strictEqual(graph.hasVertex('A'), true);
    assert.strictEqual(graph.hasVertex('B'), true);
  });

  await test('应该添加边', () => {
    const graph = new Graph<string>();
    graph.addVertex('A');
    graph.addVertex('B');
    graph.addEdge('A', 'B');

    assert.strictEqual(graph.hasEdge('A', 'B'), true);
  });

  await test('应该获取邻居节点', () => {
    const graph = new Graph<string>();
    graph.addVertex('A');
    graph.addVertex('B');
    graph.addVertex('C');
    graph.addEdge('A', 'B');
    graph.addEdge('A', 'C');

    const neighbors = graph.getNeighbors('A');
    assert.deepStrictEqual(neighbors.sort(), ['B', 'C']);
  });

  await test('应该删除顶点', () => {
    const graph = new Graph<string>();
    graph.addVertex('A');
    graph.addVertex('B');
    graph.addEdge('A', 'B');
    graph.removeVertex('A');

    assert.strictEqual(graph.hasVertex('A'), false);
    assert.strictEqual(graph.hasEdge('A', 'B'), false);
  });

  await test('应该删除边', () => {
    const graph = new Graph<string>();
    graph.addVertex('A');
    graph.addVertex('B');
    graph.addEdge('A', 'B');
    graph.removeEdge('A', 'B');

    assert.strictEqual(graph.hasEdge('A', 'B'), false);
  });

  await test('应该深度优先遍历', () => {
    const graph = new Graph<string>();
    graph.addVertex('A');
    graph.addVertex('B');
    graph.addVertex('C');
    graph.addEdge('A', 'B');
    graph.addEdge('A', 'C');

    const visited: string[] = [];
    graph.traverseDFS('A', (v) => visited.push(v));

    assert.strictEqual(visited.length, 3);
    assert.strictEqual(visited[0], 'A');
  });

  await test('应该广度优先遍历', () => {
    const graph = new Graph<string>();
    graph.addVertex('A');
    graph.addVertex('B');
    graph.addVertex('C');
    graph.addEdge('A', 'B');
    graph.addEdge('A', 'C');

    const visited: string[] = [];
    graph.traverseBFS('A', (v) => visited.push(v));

    assert.deepStrictEqual(visited, ['A', 'B', 'C']);
  });

  console.log('✅ All tests passed');
})();
