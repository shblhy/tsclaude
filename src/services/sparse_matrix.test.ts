import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SparseMatrix } from "./sparse_matrix.js";

describe("SparseMatrix", () => {
  it("stores and retrieves values", () => {
    const m = new SparseMatrix<number>(5, 5, 0);
    m.set(2, 3, 42);
    assert.equal(m.get(2, 3), 42);
  });

  it("returns default for unset cells", () => {
    const m = new SparseMatrix<number>(5, 5, -1);
    assert.equal(m.get(0, 0), -1);
  });

  it("deletes zero-value entries", () => {
    const m = new SparseMatrix<number>(5, 5, 0);
    m.set(1, 1, 5);
    m.set(1, 1, 0);
    assert.equal(m.nnz, 0);
  });

  it("multiply two sparse matrices", () => {
    const a = new SparseMatrix<number>(2, 2, 0);
    a.set(0, 0, 1); a.set(0, 1, 2);
    a.set(1, 0, 3); a.set(1, 1, 4);
    const b = new SparseMatrix<number>(2, 2, 0);
    b.set(0, 0, 5); b.set(0, 1, 6);
    b.set(1, 0, 7); b.set(1, 1, 8);
    const c = a.multiply(b);
    assert.equal(c.get(0, 0), 19); // 1*5+2*7
    assert.equal(c.get(0, 1), 22); // 1*6+2*8
    assert.equal(c.get(1, 0), 43); // 3*5+4*7
    assert.equal(c.get(1, 1), 50); // 3*6+4*8
  });

  it("iterates non-zero entries", () => {
    const m = new SparseMatrix<number>(3, 3, 0);
    m.set(0, 1, 7);
    m.set(2, 2, 9);
    const entries = [...m.entries()];
    assert.equal(entries.length, 2);
  });
});
