import { motzkin, motzkinRange, motzkinMod } from "./motzkin_numbers";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("MotzkinNumbers", () => {
  it("returns correct small Motzkin numbers", () => {
    // M(0)=1, M(1)=1, M(2)=2, M(3)=4, M(4)=9, M(5)=21
    assert.strictEqual(motzkin(0), 1n);
    assert.strictEqual(motzkin(1), 1n);
    assert.strictEqual(motzkin(2), 2n);
    assert.strictEqual(motzkin(3), 4n);
    assert.strictEqual(motzkin(4), 9n);
    assert.strictEqual(motzkin(5), 21n);
  });

  it("returns correct larger Motzkin numbers", () => {
    assert.strictEqual(motzkin(6), 51n);
    assert.strictEqual(motzkin(7), 127n);
    assert.strictEqual(motzkin(8), 323n);
    assert.strictEqual(motzkin(9), 835n);
  });

  it("motzkinRange returns array of values", () => {
    const result = motzkinRange(0, 5);
    assert.deepStrictEqual(result, [1n, 1n, 2n, 4n, 9n, 21n]);
  });

  it("motzkinMod computes modular Motzkin number", () => {
    const MOD = 1000000007n;
    assert.strictEqual(motzkinMod(5, MOD), 21n);
    assert.strictEqual(motzkinMod(9, MOD), 835n);
  });
});
