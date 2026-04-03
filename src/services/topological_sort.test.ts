import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TopologicalSort } from './topological_sort.ts';

describe('TopologicalSort', () => {
  it('sorts simple linear dependency', () => {
    const ts = new TopologicalSort();
    ts.addEdge('A', 'B');
    ts.addEdge('B', 'C');
    const { sorted, hasCycle } = ts.sort();
    assert.equal(hasCycle, false);
    assert.ok(sorted.indexOf('A') < sorted.indexOf('B'));
    assert.ok(sorted.indexOf('B') < sorted.indexOf('C'));
  });

  it('detects cycle', () => {
    const ts = new TopologicalSort();
    ts.addEdge('A', 'B');
    ts.addEdge('B', 'C');
    ts.addEdge('C', 'A'); // cycle
    const { hasCycle } = ts.sort();
    assert.equal(hasCycle, true);
  });

  it('handles multiple roots', () => {
    const ts = new TopologicalSort();
    ts.addEdge('A', 'C');
    ts.addEdge('B', 'C');
    const { sorted, hasCycle } = ts.sort();
    assert.equal(hasCycle, false);
    assert.ok(sorted.indexOf('A') < sorted.indexOf('C'));
    assert.ok(sorted.indexOf('B') < sorted.indexOf('C'));
  });

  it('isolated node appears in result', () => {
    const ts = new TopologicalSort();
    ts.addNode('X');
    ts.addEdge('A', 'B');
    const { sorted } = ts.sort();
    assert.ok(sorted.includes('X'));
  });

  it('getDependencies returns direct and indirect deps', () => {
    const ts = new TopologicalSort();
    ts.addEdge('build', 'test');
    ts.addEdge('test', 'deploy');
    const deps = ts.getDependencies('deploy');
    assert.ok(deps.includes('test'));
    assert.ok(deps.includes('build'));
  });
});
