import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  lucasTheoremMod,
  combinationMod,
  lucasLargeMod,
} from "./lucas_theorem.js";

describe("LucasTheorem", () => {
  it("C(10,3) mod 7 = 1", () => {
    // C(10,3)=120, 120 mod 7 = 1
    assert.equal(lucasTheoremMod(10, 3, 7), 120 % 7);
  });

  it("C(0,0) mod p = 1", () => {
    assert.equal(lucasTheoremMod(0, 0, 5), 1);
  });

  it("C(n,k)=0 when k>n", () => {
    assert.equal(lucasTheoremMod(3, 5, 7), 0);
  });

  it("C(5,2) mod 5 = 0 (Lucas: 5=10 in base5, 2=02 => C(1,0)*C(0,2)=1*0=0)", () => {
    assert.equal(lucasTheoremMod(5, 2, 5), 0);
  });

  it("combinationMod direct for small values", () => {
    assert.equal(combinationMod(6, 2, 7), (15 % 7));
    assert.equal(combinationMod(7, 3, 11), 35 % 11);
  });

  it("lucasLargeMod handles large n,k", () => {
    // C(1000000, 500000) mod 7 via Lucas
    const p = 7;
    const val = lucasLargeMod(1000000, 500000, p);
    assert.ok(val >= 0 && val < p);
  });

  it("C(p,1) mod p = 0 for prime p", () => {
    assert.equal(lucasTheoremMod(7, 1, 7), 0);
    assert.equal(lucasTheoremMod(13, 1, 13), 0);
  });
});
