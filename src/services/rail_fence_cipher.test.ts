import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RailFenceCipher } from "./rail_fence_cipher.js";

describe("RailFenceCipher", () => {
  it("encrypts with 2 rails", () => {
    const rfc = new RailFenceCipher(2);
    assert.equal(rfc.encrypt("HELLOWORLD"), "HLOOLELWRD");
  });

  it("encrypts with 3 rails", () => {
    const rfc = new RailFenceCipher(3);
    assert.equal(rfc.encrypt("WEAREDISCOVEREDRUNATONCE"), "WECRUOERDSOEERNTNEAIVDAC");
  });

  it("decrypts back to original", () => {
    const rfc = new RailFenceCipher(3);
    const msg = "HELLOWORLD";
    const enc = rfc.encrypt(msg);
    assert.equal(rfc.decrypt(enc), msg);
  });

  it("handles single rail", () => {
    const rfc = new RailFenceCipher(1);
    assert.equal(rfc.encrypt("HELLO"), "HELLO");
    assert.equal(rfc.decrypt("HELLO"), "HELLO");
  });

  it("encrypts and decrypts with 4 rails", () => {
    const rfc = new RailFenceCipher(4);
    const msg = "THEQUICKBROWNFOX";
    const enc = rfc.encrypt(msg);
    assert.equal(rfc.decrypt(enc), msg);
  });
});
