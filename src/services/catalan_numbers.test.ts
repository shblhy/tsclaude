import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CatalanNumbers } from "./catalan_numbers.js";

describe("CatalanNumbers", () => {
  it("first 10 Catalan numbers", () => {
    const cn = new CatalanNumbers();
    const expected = [1, 1, 2, 5, 14, 42, 132, 429, 1430, 4862];
    for (let i = 0; i < 10; i++) {
      assert.equal(cn.catalan(i), expected[i]);
    }
  });

  it("C(0) = 1", () => {
    const cn = new CatalanNumbers();
    assert.equal(cn.catalan(0), 1);
  });

  it("generates sequence up to n", () => {
    const cn = new CatalanNumbers();
    const seq = cn.sequence(5);
    assert.deepEqual(seq, [1, 1, 2, 5, 14, 42]);
  });

  it("C(n) counts balanced parentheses", () => {
    // C(3) = 5: ((())), (()()), (())(), ()(()), ()()()
    const cn = new CatalanNumbers();
    assert.equal(cn.catalan(3), 5);
  });

  it("C(n) via recursive formula", () => {
    const cn = new CatalanNumbers();
    // C(n) = sum C(i)*C(n-1-i) for i=0..n-1
    for (let n = 1; n <= 6; n++) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        sum += cn.catalan(i) * cn.catalan(n - 1 - i);
      }
      assert.equal(sum, cn.catalan(n));
    }
  });
});
