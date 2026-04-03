import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolDependencyGraph } from './tool_dependency_graph.js';

describe('ToolDependencyGraph', () => {
  describe('addNode / getNodes', () => {
    it('empty graph has no nodes', () => {
      const g = new ToolDependencyGraph();
      assert.deepEqual(g.getNodes(), []);
    });

    it('addNode registers a node', () => {
      const g = new ToolDependencyGraph();
      g.addNode('A');
      assert.ok(g.getNodes().includes('A'));
    });

    it('addNode is idempotent', () => {
      const g = new ToolDependencyGraph();
      g.addNode('A');
      g.addNode('A');
      const nodes = g.getNodes();
      assert.equal(nodes.filter(n => n === 'A').length, 1);
    });
  });

  describe('removeNode', () => {
    it('removes the node', () => {
      const g = new ToolDependencyGraph();
      g.addNode('A');
      g.removeNode('A');
      assert.ok(!g.getNodes().includes('A'));
    });

    it('removes dependency references to deleted node', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('B', 'A');
      g.removeNode('A');
      assert.deepEqual(g.getDependencies('B'), []);
    });

    it('removeNode no-op for non-existent node', () => {
      const g = new ToolDependencyGraph();
      g.removeNode('X'); // should not throw
      assert.deepEqual(g.getNodes(), []);
    });
  });

  describe('addDependency / getDependencies', () => {
    it('adds dependency from to to', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('B', 'A');
      assert.ok(g.getDependencies('B').includes('A'));
    });

    it('auto-creates missing nodes', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('B', 'A');
      assert.ok(g.getNodes().includes('A'));
      assert.ok(g.getNodes().includes('B'));
    });

    it('multiple dependencies', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('C', 'A');
      g.addDependency('C', 'B');
      const deps = g.getDependencies('C');
      assert.ok(deps.includes('A'));
      assert.ok(deps.includes('B'));
    });

    it('getDependencies returns empty for unknown node', () => {
      const g = new ToolDependencyGraph();
      assert.deepEqual(g.getDependencies('X'), []);
    });
  });

  describe('getDependents', () => {
    it('finds dependents of a node', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('B', 'A');
      g.addDependency('C', 'A');
      const dependents = g.getDependents('A');
      assert.ok(dependents.includes('B'));
      assert.ok(dependents.includes('C'));
    });

    it('returns empty if no dependents', () => {
      const g = new ToolDependencyGraph();
      g.addNode('A');
      assert.deepEqual(g.getDependents('A'), []);
    });
  });

  describe('hasCycle', () => {
    it('no cycle for empty graph', () => {
      const g = new ToolDependencyGraph();
      assert.equal(g.hasCycle(), false);
    });

    it('no cycle for linear chain', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('B', 'A');
      g.addDependency('C', 'B');
      assert.equal(g.hasCycle(), false);
    });

    it('detects direct cycle A->B->A', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('A', 'B');
      g.addDependency('B', 'A');
      assert.equal(g.hasCycle(), true);
    });

    it('detects indirect cycle A->B->C->A', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('A', 'B');
      g.addDependency('B', 'C');
      g.addDependency('C', 'A');
      assert.equal(g.hasCycle(), true);
    });

    it('no cycle for diamond dependency', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('D', 'B');
      g.addDependency('D', 'C');
      g.addDependency('B', 'A');
      g.addDependency('C', 'A');
      assert.equal(g.hasCycle(), false);
    });
  });

  describe('topologicalSort', () => {
    it('returns single node for single node', () => {
      const g = new ToolDependencyGraph();
      g.addNode('A');
      const sorted = g.topologicalSort();
      assert.deepEqual(sorted, ['A']);
    });

    it('returns null for cyclic graph', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('A', 'B');
      g.addDependency('B', 'A');
      assert.equal(g.topologicalSort(), null);
    });

    it('dependency comes before dependant', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('B', 'A'); // B depends on A, A should come first
      const sorted = g.topologicalSort()!;
      assert.ok(sorted !== null);
      const indexA = sorted.indexOf('A');
      const indexB = sorted.indexOf('B');
      assert.ok(indexA < indexB, `A (${indexA}) should come before B (${indexB})`);
    });

    it('all nodes present in sorted result', () => {
      const g = new ToolDependencyGraph();
      g.addDependency('C', 'A');
      g.addDependency('C', 'B');
      g.addDependency('B', 'A');
      const sorted = g.topologicalSort()!;
      assert.ok(sorted !== null);
      assert.equal(sorted.length, 3);
      assert.ok(sorted.includes('A'));
      assert.ok(sorted.includes('B'));
      assert.ok(sorted.includes('C'));
    });
  });
});
