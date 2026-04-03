/**
 * GraphTraversal 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Graph } from './graph_traversal.js';

describe('Graph', () => {
  it('addEdge 和 bfs 广度优先遍历', () => {
    const g = new Graph<string>();
    g.addEdge('A', 'B');
    g.addEdge('A', 'C');
    g.addEdge('B', 'D');
    const result = g.bfs('A');
    assert.equal(result[0], 'A');
    assert.ok(result.includes('B'));
    assert.ok(result.includes('C'));
    assert.ok(result.includes('D'));
  });

  it('dfs 深度优先遍历包含所有节点', () => {
    const g = new Graph<string>();
    g.addEdge('A', 'B');
    g.addEdge('A', 'C');
    g.addEdge('B', 'D');
    const result = g.dfs('A');
    assert.equal(result[0], 'A');
    assert.ok(result.includes('B'));
    assert.ok(result.includes('C'));
    assert.ok(result.includes('D'));
  });

  it('hasPath 检测两节点间是否存在路径', () => {
    const g = new Graph<string>();
    g.addEdge('A', 'B');
    g.addEdge('B', 'C');
    assert.equal(g.hasPath('A', 'C'), true);
    assert.equal(g.hasPath('C', 'A'), false);
  });

  it('shortestPath 返回最短路径', () => {
    const g = new Graph<string>();
    g.addEdge('A', 'B');
    g.addEdge('A', 'C');
    g.addEdge('C', 'D');
    g.addEdge('B', 'D');
    const path = g.shortestPath('A', 'D');
    assert.ok(path !== null);
    assert.equal(path![0], 'A');
    assert.equal(path![path!.length - 1], 'D');
    assert.equal(path!.length, 3); // A -> B -> D 或 A -> C -> D
  });

  it('shortestPath 不存在时返回 null', () => {
    const g = new Graph<string>();
    g.addEdge('A', 'B');
    assert.equal(g.shortestPath('A', 'Z'), null);
  });

  it('addNode 添加独立节点', () => {
    const g = new Graph<number>();
    g.addNode(1);
    g.addNode(2);
    assert.equal(g.nodes.size, 2);
  });

  it('有向图中边是单向的', () => {
    const g = new Graph<string>();
    g.addEdge('X', 'Y');
    const neighbors = g.getNeighbors('Y');
    assert.equal(neighbors.includes('X'), false);
  });

  it('无向图 addUndirectedEdge 双向可达', () => {
    const g = new Graph<string>();
    g.addUndirectedEdge('X', 'Y');
    assert.ok(g.getNeighbors('X').includes('Y'));
    assert.ok(g.getNeighbors('Y').includes('X'));
  });
});
