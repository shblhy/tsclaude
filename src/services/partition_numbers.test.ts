import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PartitionNumbers } from "./partition_numbers.js";

describe("PartitionNumbers", () => {
  it("p(0) = 1", () => {
    const pn = new PartitionNumbers();
    assert.equal(pn.p(0), 1);
  });

  it("p(1) = 1", () => {
    const pn = new PartitionNumbers();
    assert.equal(pn.p(1), 1);
  });

  it("p(4) = 5", () => {
    // 4=4, 4=3+1, 4=2+2, 4=2+1+1, 4=1+1+1+1
    const pn = new PartitionNumbers();
    assert.equal(pn.p(4), 5);
  });

  it("p(10) = 42", () => {
    const pn = new PartitionNumbers();
    assert.equal(pn.p(10), 42);
  });

  it("first 8 partition numbers", () => {
    const pn = new PartitionNumbers();
    const expected = [1, 1, 2, 3, 5, 7, 11, 15];
    for (let i = 0; i < 8; i++) {
      assert.equal(pn.p(i), expected[i]);
    }
  });

  it("sequence returns array", () => {
    const pn = new PartitionNumbers();
    const seq = pn.sequence(5);
    assert.deepEqual(seq, [1, 1, 2, 3, 5, 7]);
  });
});
