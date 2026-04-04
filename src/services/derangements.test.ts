import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Derangements } from "./derangements.js";

describe("Derangements", () => {
  it("D(0) = 1", () => {
    const d = new Derangements();
    assert.equal(d.count(0), 1);
  });

  it("D(1) = 0", () => {
    const d = new Derangements();
    assert.equal(d.count(1), 0);
  });

  it("D(2) = 1", () => {
    const d = new Derangements();
    assert.equal(d.count(2), 1); // only (2,1)
  });

  it("D(3) = 2", () => {
    const d = new Derangements();
    assert.equal(d.count(3), 2); // (2,3,1) and (3,1,2)
  });

  it("D(4) = 9", () => {
    const d = new Derangements();
    assert.equal(d.count(4), 9);
  });

  it("subfactorial formula matches", () => {
    const d = new Derangements();
    // D(n) / n! approaches 1/e
    const n = 10;
    const Dn = d.count(n);
    let nFact = 1;
    for (let i = 1; i <= n; i++) nFact *= i;
    const ratio = Dn / nFact;
    assert.ok(Math.abs(ratio - 1 / Math.E) < 0.01);
  });

  it("probability that random permutation is derangement", () => {
    const d = new Derangements();
    const prob = d.probability(5);
    assert.ok(Math.abs(prob - 1 / Math.E) < 0.1);
  });
});
