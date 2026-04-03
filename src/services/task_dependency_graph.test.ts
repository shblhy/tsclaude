/**
 * TaskDependencyGraph 单元测试
 * TDD: 先写测试
 *
 * 任务依赖图：添加任务及依赖关系，拓扑排序，检测循环依赖
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TaskDependencyGraph } from './task_dependency_graph.js';

describe('TaskDependencyGraph', () => {
  describe('addTask', () => {
    it('adds a task with no dependencies', () => {
      const graph = new TaskDependencyGraph();
      graph.addTask('A');
      assert.ok(graph.hasTask('A'));
    });

    it('returns false for hasTask on unknown task', () => {
      const graph = new TaskDependencyGraph();
      assert.equal(graph.hasTask('X'), false);
    });
  });

  describe('addDependency', () => {
    it('adds dependency between tasks', () => {
      const graph = new TaskDependencyGraph();
      graph.addTask('A');
      graph.addTask('B');
      graph.addDependency('B', 'A'); // B depends on A
      const deps = graph.getDependencies('B');
      assert.ok(deps.includes('A'));
    });

    it('auto-creates tasks when adding dependency', () => {
      const graph = new TaskDependencyGraph();
      graph.addDependency('B', 'A');
      assert.ok(graph.hasTask('A'));
      assert.ok(graph.hasTask('B'));
    });
  });

  describe('topologicalSort', () => {
    it('returns single task for single node', () => {
      const graph = new TaskDependencyGraph();
      graph.addTask('A');
      const order = graph.topologicalSort();
      assert.deepEqual(order, ['A']);
    });

    it('returns dependency before dependent', () => {
      const graph = new TaskDependencyGraph();
      graph.addDependency('B', 'A'); // B depends on A → A first
      const order = graph.topologicalSort();
      assert.ok(order.indexOf('A') < order.indexOf('B'));
    });

    it('handles chain of dependencies', () => {
      const graph = new TaskDependencyGraph();
      graph.addDependency('C', 'B');
      graph.addDependency('B', 'A');
      const order = graph.topologicalSort();
      assert.ok(order.indexOf('A') < order.indexOf('B'));
      assert.ok(order.indexOf('B') < order.indexOf('C'));
    });

    it('handles multiple independent tasks', () => {
      const graph = new TaskDependencyGraph();
      graph.addTask('X');
      graph.addTask('Y');
      graph.addTask('Z');
      const order = graph.topologicalSort();
      assert.equal(order.length, 3);
      assert.ok(order.includes('X'));
      assert.ok(order.includes('Y'));
      assert.ok(order.includes('Z'));
    });
  });

  describe('hasCycle', () => {
    it('returns false for acyclic graph', () => {
      const graph = new TaskDependencyGraph();
      graph.addDependency('B', 'A');
      graph.addDependency('C', 'B');
      assert.equal(graph.hasCycle(), false);
    });

    it('returns true for direct cycle', () => {
      const graph = new TaskDependencyGraph();
      graph.addDependency('A', 'B');
      graph.addDependency('B', 'A');
      assert.equal(graph.hasCycle(), true);
    });

    it('returns true for indirect cycle', () => {
      const graph = new TaskDependencyGraph();
      graph.addDependency('B', 'A');
      graph.addDependency('C', 'B');
      graph.addDependency('A', 'C'); // A → C → B → A
      assert.equal(graph.hasCycle(), true);
    });

    it('throws when topologicalSort is called on cyclic graph', () => {
      const graph = new TaskDependencyGraph();
      graph.addDependency('A', 'B');
      graph.addDependency('B', 'A');
      assert.throws(() => graph.topologicalSort());
    });
  });

  describe('getReadyTasks', () => {
    it('returns tasks with no pending dependencies', () => {
      const graph = new TaskDependencyGraph();
      graph.addDependency('B', 'A');
      graph.addTask('C');
      const ready = graph.getReadyTasks(new Set());
      assert.ok(ready.includes('A'));
      assert.ok(ready.includes('C'));
      assert.ok(!ready.includes('B'));
    });

    it('returns B when A is completed', () => {
      const graph = new TaskDependencyGraph();
      graph.addDependency('B', 'A');
      const ready = graph.getReadyTasks(new Set(['A']));
      assert.ok(ready.includes('B'));
    });
  });
});
