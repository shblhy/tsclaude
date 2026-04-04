import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DancingLinksExactCover, solveNQueens } from './dancing_links_exact_cover.js';

describe('DancingLinksExactCover', () => {
  it('solves simple exact cover', () => {
    // 4 columns, valid exact cover: rows 0 and 2
    // Row 0 covers {0,1}, Row 1 covers {1,2}, Row 2 covers {2,3}, Row 3 covers {0,3}
    // Solution: Row 0 + Row 2 = {0,1} + {2,3} = all 4 columns exactly once
    const dlx = new DancingLinksExactCover(4);
    dlx.addRow(0, [0, 1]);
    dlx.addRow(1, [1, 2]);
    dlx.addRow(2, [2, 3]);
    dlx.addRow(3, [0, 3]);
    const solutions = dlx.solve(10);
    assert.ok(solutions.length > 0);
    // Should find solution with rows 0,2 or rows 1,3
    const rowSets = solutions.map(s => s.sort().join(','));
    assert.ok(rowSets.includes('0,2') || rowSets.includes('1,3'));
  });

  it('returns empty when no solution', () => {
    const dlx = new DancingLinksExactCover(3);
    dlx.addRow(0, [0, 1]);
    dlx.addRow(1, [1, 2]);
    // column 0 and 2 cannot both be covered
    const solutions = dlx.solve();
    // Should have no exact cover solution
    assert.equal(solutions.length, 0);
  });

  it('solves 4-queens problem', () => {
    const solutions = solveNQueens(4);
    assert.equal(solutions.length, 2);
    for (const sol of solutions) {
      assert.equal(sol.length, 4);
      // All columns unique
      assert.equal(new Set(sol).size, 4);
    }
  });

  it('solves 1-queens trivially', () => {
    const solutions = solveNQueens(1);
    assert.equal(solutions.length, 1);
    assert.deepEqual(solutions[0], [0]);
  });

  it('finds multiple solutions when maxSolutions > 1', () => {
    const solutions = solveNQueens(5);
    assert.ok(solutions.length >= 2);
  });
});
