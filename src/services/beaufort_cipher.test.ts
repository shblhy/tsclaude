import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BeaufortCipher } from "./beaufort_cipher.js";

describe("BeaufortCipher", () => {
  it("encrypts a message", () => {
    const bc = new BeaufortCipher("KEY");
    const enc = bc.encrypt("HELLO");
    assert.ok(typeof enc === "string");
    assert.equal(enc.length, 5);
  });

  it("is reciprocal - encrypt equals decrypt", () => {
    const bc = new BeaufortCipher("SECRET");
    const msg = "HELLOWORLD";
    const enc = bc.encrypt(msg);
    assert.equal(bc.encrypt(enc), msg);
  });

  it("decrypts back to original", () => {
    const bc = new BeaufortCipher("CRYPTO");
    const msg = "TESTMESSAGE";
    const enc = bc.encrypt(msg);
    assert.equal(bc.decrypt(enc), msg);
  });

  it("handles repeating key correctly", () => {
    const bc = new BeaufortCipher("AB");
    const msg = "ABCD";
    const enc = bc.encrypt(msg);
    assert.equal(enc.length, 4);
    assert.equal(bc.decrypt(enc), msg);
  });

  it("works with single-char key", () => {
    const bc = new BeaufortCipher("Z");
    const msg = "HELLO";
    assert.equal(bc.decrypt(bc.encrypt(msg)), msg);
  });
});
