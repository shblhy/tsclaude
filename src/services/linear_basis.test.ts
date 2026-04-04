import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LinearBasis } from "./linear_basis.js";

describe("LinearBasis", () => {
  it("inserts elements and checks representation", () => {
    const lb = new LinearBasis();
    lb.insert(6);  // 110
    lb.insert(5);  // 101
    lb.insert(3);  // 011
    assert.equal(lb.size(), 2); // 6,5,3 span 2D space (3 = 6 XOR 5)
  });

  it("finds maximum XOR subset sum", () => {
    const lb = new LinearBasis();
    [1, 2, 3, 4].forEach(v => lb.insert(v));
    const maxXor = lb.maxXor();
    assert.equal(maxXor, 7); // 1 XOR 2 XOR 4 = 7
  });

  it("checks if value can be represented", () => {
    const lb = new LinearBasis();
    lb.insert(5); // 101
    lb.insert(3); // 011
    assert.equal(lb.canRepresent(6), true);  // 5 XOR 3 = 6
    assert.equal(lb.canRepresent(5), true);
    assert.equal(lb.canRepresent(3), true);
    assert.equal(lb.canRepresent(0), true);  // empty XOR
  });

  it("finds max XOR with given value", () => {
    const lb = new LinearBasis();
    [3, 5, 6].forEach(v => lb.insert(v));
    // 3=011, 5=101, 6=110 (6 is dependent = 3 XOR 5)
    // Achievable XOR values: 0,3,5,6 => max = 6
    const max = lb.maxXorWith(0);
    assert.equal(max, 6);
    // With val=1 (001): XOR with 5=101 gives 100=4, with 3=011 gives 010=2, with both gives 7
    const max2 = lb.maxXorWith(1);
    assert.equal(max2, 7);
  });

  it("handles empty basis", () => {
    const lb = new LinearBasis();
    assert.equal(lb.size(), 0);
    assert.equal(lb.maxXor(), 0);
  });

  it("merge two bases", () => {
    const lb1 = new LinearBasis();
    lb1.insert(3);
    lb1.insert(5);
    const lb2 = new LinearBasis();
    lb2.insert(6);
    lb1.merge(lb2);
    const max = lb1.maxXor();
    assert.ok(max >= 6);
  });
});
