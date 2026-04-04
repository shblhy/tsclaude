import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HillCipher } from "./hill_cipher.js";

describe("HillCipher", () => {
  it("encrypts with 2x2 key matrix", () => {
    // Key matrix [[3,3],[2,5]]
    const hc = new HillCipher([[3, 3], [2, 5]]);
    const enc = hc.encrypt("HELP");
    assert.ok(typeof enc === "string");
    assert.equal(enc.length, 4);
  });

  it("decrypts back to original", () => {
    const hc = new HillCipher([[3, 3], [2, 5]]);
    const msg = "HELP";
    const enc = hc.encrypt(msg);
    assert.equal(hc.decrypt(enc), msg);
  });

  it("throws for non-invertible key", () => {
    // [[2,4],[1,2]] has det=0
    assert.throws(() => new HillCipher([[2, 4], [1, 2]]), /not invertible/i);
  });

  it("encrypts and decrypts 3x3 key", () => {
    const key = [[6, 24, 1], [13, 16, 10], [20, 17, 15]];
    const hc = new HillCipher(key);
    const msg = "ACTGHI";
    const enc = hc.encrypt(msg);
    assert.equal(hc.decrypt(enc), msg);
  });

  it("pads message to block size", () => {
    const hc = new HillCipher([[3, 3], [2, 5]]);
    const enc = hc.encrypt("A"); // pads to "AX"
    assert.equal(enc.length, 2);
  });
});
