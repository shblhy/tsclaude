import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DancingLinks } from './dancing_links.js';

describe('DancingLinks', () => {
  it('solves simple exact cover', () => {
    // 4 columns, 5 rows
    // Row 0: covers cols [0,1]
    // Row 1: covers cols [2,3]
    // Row 2: covers cols [0,2]
    // Row 3: covers cols [1,3]
    // Row 4: covers cols [0,1,2,3]
    // Exact cover: Row 0 + Row 1 = {0,1} + {2,3} = all columns
    const dlx = new DancingLinks(4);
    dlx.addRow([0, 1]);    // row 0
    dlx.addRow([2, 3]);    // row 1
    dlx.addRow([0, 2]);    // row 2
    dlx.addRow([1, 3]);    // row 3
    dlx.addRow([0, 1, 2, 3]); // row 4
    const solution = dlx.solve();
    assert.notEqual(solution, null);
    assert.equal(solution!.length, 2);
    const rowSet = new Set(solution);
    assert.equal(rowSet.has(0) && rowSet.has(1), true);
  });

  it('returns null when no exact cover exists', () => {
    // 3 columns, rows only cover 2 of them
    const dlx = new DancingLinks(3);
    dlx.addRow([0, 1]);
    dlx.addRow([1, 2]);
    // No single combination covers exactly all 3 without overlap
    // row0+row1 = {0,1}+{1,2} overlaps at 1
    const solution = dlx.solve();
    assert.equal(solution, null);
  });

  it('solves single-row exact cover', () => {
    const dlx = new DancingLinks(3);
    dlx.addRow([0, 1, 2]);
    const solution = dlx.solve();
    assert.deepEqual(solution, [0]);
  });
});
