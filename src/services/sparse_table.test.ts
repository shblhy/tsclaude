import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SparseTable } from "./sparse_table.ts";

describe("SparseTable", () => {
  it("should answer range minimum queries", () => {
    const st = new SparseTable([2, 4, 3, 1, 6, 7, 8, 9, 1, 7]);
    assert.strictEqual(st.query(0, 4), 1);
    assert.strictEqual(st.query(5, 9), 1);
    assert.strictEqual(st.query(0, 0), 2);
  });

  it("should handle single element", () => {
    const st = new SparseTable([5]);
    assert.strictEqual(st.query(0, 0), 5);
  });
});
