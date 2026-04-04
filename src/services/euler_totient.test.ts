import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  eulerTotient,
  totientSieve,
  sumTotients,
  coprimeCount,
} from "./euler_totient.js";

describe("EulerTotient", () => {
  it("φ(1) = 1", () => assert.equal(eulerTotient(1), 1));
  it("φ(2) = 1", () => assert.equal(eulerTotient(2), 1));
  it("φ(6) = 2", () => assert.equal(eulerTotient(6), 2));
  it("φ(12) = 4", () => assert.equal(eulerTotient(12), 4));
  it("φ(prime p) = p-1", () => {
    assert.equal(eulerTotient(7), 6);
    assert.equal(eulerTotient(13), 12);
  });

  it("totientSieve computes all φ(i) for i=1..n", () => {
    const phi = totientSieve(10);
    assert.equal(phi[1], 1);
    assert.equal(phi[2], 1);
    assert.equal(phi[6], 2);
    assert.equal(phi[10], 4);
  });

  it("sumTotients: sum φ(k) for k=1..n = n*(n+1)/2 for n=1 is 1", () => {
    // Known: sum_{k=1}^{n} φ(k) = (n^2 + n + 2)/2 ... actually no explicit formula
    // Just verify against direct computation
    const phi = totientSieve(5);
    const directSum = [1, 2, 3, 4, 5].reduce((s, k) => s + phi[k], 0);
    assert.equal(sumTotients(5), directSum);
  });

  it("coprimeCount matches φ(n) for n > 1", () => {
    assert.equal(coprimeCount(9), eulerTotient(9)); // φ(9)=6
    assert.equal(coprimeCount(12), eulerTotient(12)); // φ(12)=4
  });
});
