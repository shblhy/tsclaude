import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AffineCipher } from "./affine_cipher.js";

describe("AffineCipher", () => {
  it("encrypts with a=5 b=8", () => {
    const ac = new AffineCipher(5, 8);
    assert.equal(ac.encrypt("AFFINECIPHER"), "IHHWVCSWFRCP");
  });

  it("decrypts back to original", () => {
    const ac = new AffineCipher(5, 8);
    assert.equal(ac.decrypt("IHHWVCSWFRCP"), "AFFINECIPHER");
  });

  it("throws for non-coprime a", () => {
    assert.throws(() => new AffineCipher(4, 1), /coprime/i);
  });

  it("handles lowercase input", () => {
    const ac = new AffineCipher(7, 3);
    const enc = ac.encrypt("hello");
    assert.equal(enc, ac.encrypt("HELLO"));
  });

  it("round-trip with various keys", () => {
    for (const [a, b] of [[3, 5], [7, 11], [11, 2], [17, 20]] as [number, number][]) {
      const ac = new AffineCipher(a, b);
      const msg = "TESTMESSAGE";
      assert.equal(ac.decrypt(ac.encrypt(msg)), msg);
    }
  });
});
