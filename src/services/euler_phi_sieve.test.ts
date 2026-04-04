import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EulerPhiSieve } from "./euler_phi_sieve.js";

describe("EulerPhiSieve", () => {
  it("phi(1) = 1", () => {
    const eps = new EulerPhiSieve(10);
    assert.equal(eps.phi(1), 1);
  });

  it("phi(prime) = prime - 1", () => {
    const eps = new EulerPhiSieve(20);
    assert.equal(eps.phi(7), 6);
    assert.equal(eps.phi(13), 12);
  });

  it("phi(12) = 4", () => {
    const eps = new EulerPhiSieve(20);
    assert.equal(eps.phi(12), 4);
  });

  it("sieve computes all phi values up to N", () => {
    const eps = new EulerPhiSieve(10);
    const vals = eps.getAll();
    assert.deepEqual(vals.slice(1), [1, 1, 2, 2, 4, 2, 6, 4, 6, 4]);
  });

  it("sum of phi(k) for k=1..n is Euler's totient sum", () => {
    const eps = new EulerPhiSieve(6);
    // sum phi(1..6) = 1+1+2+2+4+2 = 12
    const vals = eps.getAll();
    const sum = vals.slice(1).reduce((a, b) => a + b, 0);
    assert.equal(sum, 12);
  });
});
