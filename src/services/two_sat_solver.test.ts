import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TwoSatSolver } from './two_sat_solver.js';

describe('TwoSatSolver', () => {
  it('solves simple satisfiable formula', () => {
    // (x0 OR x1) AND (NOT x0 OR x1)
    const solver = new TwoSatSolver(2);
    solver.addClause(0, false, 1, false);  // x0 OR x1
    solver.addClause(0, true, 1, false);   // NOT x0 OR x1
    const result = solver.solve();
    assert.notEqual(result, null);
    // verify: x1 must be true
    assert.equal(result![1], true);
  });

  it('detects unsatisfiable formula', () => {
    // x0 AND NOT x0
    const solver = new TwoSatSolver(1);
    solver.addClause(0, false, 0, false); // x0 OR x0 -> x0
    solver.addClause(0, true, 0, true);   // NOT x0 OR NOT x0 -> NOT x0
    const result = solver.solve();
    assert.equal(result, null);
  });

  it('handles single variable', () => {
    const solver = new TwoSatSolver(1);
    solver.addClause(0, false, 0, false); // x0
    const result = solver.solve();
    assert.notEqual(result, null);
    assert.equal(result![0], true);
  });

  it('solves larger formula', () => {
    // (x0 OR x1) AND (x1 OR x2) AND (NOT x0 OR NOT x2)
    const solver = new TwoSatSolver(3);
    solver.addClause(0, false, 1, false);
    solver.addClause(1, false, 2, false);
    solver.addClause(0, true, 2, true);
    const result = solver.solve();
    assert.notEqual(result, null);
    const vals = result!;
    assert.equal((vals[0] || vals[1]), true);
    assert.equal((vals[1] || vals[2]), true);
    assert.equal((!vals[0] || !vals[2]), true);
  });
});
