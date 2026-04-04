import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ColumnarTransposition } from "./columnar_transposition.js";

describe("ColumnarTransposition", () => {
  it("encrypts with key ZEBRAS", () => {
    const ct = new ColumnarTransposition("ZEBRAS");
    const enc = ct.encrypt("WEAREDISCOVEREDFLEEAANOW");
    assert.ok(typeof enc === "string");
    assert.equal(enc.replace(/X/g, "").length <= 24, true);
  });

  it("decrypts back to original", () => {
    const ct = new ColumnarTransposition("KEY");
    const msg = "HELLOWORLD";
    const enc = ct.encrypt(msg);
    const dec = ct.decrypt(enc);
    // Remove padding
    assert.ok(dec.startsWith(msg) || dec.replace(/X+$/, "") === msg);
  });

  it("encrypts with numeric key", () => {
    const ct = new ColumnarTransposition("3142");
    const enc = ct.encrypt("HELLO");
    assert.ok(typeof enc === "string");
    assert.ok(enc.length >= 4);
  });

  it("round-trip with various keys", () => {
    for (const key of ["SECRET", "CRYPTO", "ABCDE"]) {
      const ct = new ColumnarTransposition(key);
      const msg = "THEQUICKBROWNFOX";
      const enc = ct.encrypt(msg);
      const dec = ct.decrypt(enc);
      assert.ok(dec.startsWith(msg) || dec.replace(/X+$/, "") === msg);
    }
  });

  it("handles single-character key", () => {
    const ct = new ColumnarTransposition("A");
    const msg = "HELLO";
    assert.equal(ct.decrypt(ct.encrypt(msg)), msg);
  });
});
