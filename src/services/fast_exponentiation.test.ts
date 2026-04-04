import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fastPow, modPow } from "./fast_exponentiation.ts";

describe("fastExponentiation", () => {
  it("should compute power fast", () => {
    assert.strictEqual(fastPow(2, 10), 1024);
    assert.strictEqual(fastPow(3, 0), 1);
    assert.strictEqual(fastPow(5, 1), 5);
  });

  it("should compute modular power", () => {
    assert.strictEqual(modPow(2, 10, 1000), 24);
    assert.strictEqual(modPow(3, 4, 7), 4);
  });
});
