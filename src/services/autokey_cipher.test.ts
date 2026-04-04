import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AutokeyCipher } from "./autokey_cipher.js";

describe("AutokeyCipher", () => {
  it("encrypts a message", () => {
    const ac = new AutokeyCipher("QUEENLY");
    const enc = ac.encrypt("ATTACKATDAWN");
    assert.equal(enc, "QNXEPVYTWTWP");
  });

  it("decrypts back to original", () => {
    const ac = new AutokeyCipher("QUEENLY");
    const enc = ac.encrypt("ATTACKATDAWN");
    assert.equal(ac.decrypt(enc), "ATTACKATDAWN");
  });

  it("round-trip with various keys", () => {
    for (const [key, msg] of [["SECRET", "HELLOWORLD"], ["CRYPTO", "TESTMESSAGE"]] as [string, string][]) {
      const ac = new AutokeyCipher(key);
      assert.equal(ac.decrypt(ac.encrypt(msg)), msg);
    }
  });

  it("key is extended with plaintext", () => {
    const ac = new AutokeyCipher("K");
    const msg = "HELLO";
    const enc = ac.encrypt(msg);
    assert.equal(enc.length, 5);
    assert.equal(ac.decrypt(enc), msg);
  });

  it("handles single-char message", () => {
    const ac = new AutokeyCipher("KEY");
    const enc = ac.encrypt("A");
    assert.equal(ac.decrypt(enc), "A");
  });
});
