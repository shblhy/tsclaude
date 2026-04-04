import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SparseTable2D } from './sparse_table_2d.js';

describe('SparseTable2D', () => {
  it('builds and queries 2D range minimum', () => {
    const grid = [
      [3, 1, 4, 1],
      [5, 9, 2, 6],
      [5, 3, 5, 8],
      [9, 7, 9, 3],
    ];
    const st = new SparseTable2D(grid, Math.min);
    assert.equal(st.query(0, 0, 1, 1), 1);
    assert.equal(st.query(0, 0, 3, 3), 1);
    assert.equal(st.query(1, 1, 2, 2), 2);
  });

  it('queries single cell', () => {
    const grid = [[5, 7], [3, 8]];
    const st = new SparseTable2D(grid, Math.min);
    assert.equal(st.query(0, 0, 0, 0), 5);
    assert.equal(st.query(1, 0, 1, 0), 3);
  });

  it('works with max query', () => {
    const grid = [[1, 2], [3, 4]];
    const st = new SparseTable2D(grid, Math.max);
    assert.equal(st.query(0, 0, 1, 1), 4);
    assert.equal(st.query(0, 0, 0, 1), 2);
  });

  it('handles single row', () => {
    const grid = [[3, 1, 4, 1, 5, 9]];
    const st = new SparseTable2D(grid, Math.min);
    assert.equal(st.query(0, 1, 0, 4), 1);
  });

  it('handles 1x1 grid', () => {
    const st = new SparseTable2D([[42]], Math.min);
    assert.equal(st.query(0, 0, 0, 0), 42);
  });
});
