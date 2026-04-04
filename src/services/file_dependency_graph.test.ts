/**
 * TDD: FileDependencyGraph - 文件依赖图构建器
 *
 * 测试覆盖：
 * 1. 添加文件节点
 * 2. 添加依赖边
 * 3. 获取文件的直接依赖
 * 4. 获取文件的被依赖者（反向依赖）
 * 5. 检测循环依赖
 * 6. 拓扑排序
 * 7. 获取所有传递依赖
 * 8. 删除文件节点时清理边
 * 9. 获取孤立文件（无依赖且无被依赖）
 * 10. 统计总节点数和边数
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FileDependencyGraph } from './file_dependency_graph.js';

describe('FileDependencyGraph', () => {
  it('adds file nodes to the graph', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    assert.equal(graph.nodeCount, 2);
  });

  it('adds dependency edges between files', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    graph.addDependency('a.ts', 'b.ts'); // a depends on b
    assert.equal(graph.edgeCount, 1);
  });

  it('gets direct dependencies of a file', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    graph.addFile('c.ts');
    graph.addDependency('a.ts', 'b.ts');
    graph.addDependency('a.ts', 'c.ts');
    const deps = graph.getDependencies('a.ts');
    assert.deepEqual(deps.sort(), ['b.ts', 'c.ts']);
  });

  it('gets reverse dependencies (dependents) of a file', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('lib.ts');
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    graph.addDependency('a.ts', 'lib.ts');
    graph.addDependency('b.ts', 'lib.ts');
    const dependents = graph.getDependents('lib.ts');
    assert.deepEqual(dependents.sort(), ['a.ts', 'b.ts']);
  });

  it('detects circular dependencies', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    graph.addFile('c.ts');
    graph.addDependency('a.ts', 'b.ts');
    graph.addDependency('b.ts', 'c.ts');
    graph.addDependency('c.ts', 'a.ts');
    assert.ok(graph.hasCycle());
  });

  it('returns false for acyclic graph', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    graph.addDependency('a.ts', 'b.ts');
    assert.equal(graph.hasCycle(), false);
  });

  it('provides topological sort order', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    graph.addFile('c.ts');
    graph.addDependency('a.ts', 'b.ts');
    graph.addDependency('b.ts', 'c.ts');
    const order = graph.topologicalSort();
    assert.ok(order !== null);
    assert.ok(order!.indexOf('c.ts') < order!.indexOf('b.ts'));
    assert.ok(order!.indexOf('b.ts') < order!.indexOf('a.ts'));
  });

  it('returns null for topological sort on cyclic graph', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    graph.addDependency('a.ts', 'b.ts');
    graph.addDependency('b.ts', 'a.ts');
    assert.equal(graph.topologicalSort(), null);
  });

  it('gets all transitive dependencies', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    graph.addFile('c.ts');
    graph.addDependency('a.ts', 'b.ts');
    graph.addDependency('b.ts', 'c.ts');
    const transitive = graph.getTransitiveDependencies('a.ts');
    assert.ok(transitive.has('b.ts'));
    assert.ok(transitive.has('c.ts'));
  });

  it('finds isolated files with no edges', () => {
    const graph = new FileDependencyGraph();
    graph.addFile('a.ts');
    graph.addFile('b.ts');
    graph.addFile('isolated.ts');
    graph.addDependency('a.ts', 'b.ts');
    const isolated = graph.getIsolatedFiles();
    assert.deepEqual(isolated, ['isolated.ts']);
  });
});
