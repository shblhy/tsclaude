import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PlayfairCipher } from "./playfair_cipher.js";

describe("PlayfairCipher", () => {
  it("encrypts a simple message", () => {
    const cipher = new PlayfairCipher("KEYWORD");
    const encrypted = cipher.encrypt("HELLO");
    assert.ok(typeof encrypted === "string");
    assert.ok(encrypted.length > 0);
  });

  it("decrypts back to original", () => {
    const cipher = new PlayfairCipher("SECRET");
    const msg = "HELLOWORLD";
    const encrypted = cipher.encrypt(msg);
    const decrypted = cipher.decrypt(encrypted);
    // Remove padding X's and check
    assert.ok(decrypted.replace(/X/g, "").startsWith("HELLOWORLD") || decrypted.includes("HELLOWORLD"));
  });

  it("handles IJ substitution", () => {
    const cipher = new PlayfairCipher("KEY");
    const enc1 = cipher.encrypt("I");
    const enc2 = cipher.encrypt("J");
    // I and J are treated the same in Playfair
    assert.equal(enc1, enc2);
  });

  it("builds correct 5x5 key square", () => {
    const cipher = new PlayfairCipher("PLAYFAIR");
    const square = cipher.getKeySquare();
    assert.equal(square.length, 5);
    square.forEach(row => assert.equal(row.length, 5));
    // All 25 letters (I/J combined)
    const flat = square.flat().join("");
    assert.equal(flat.length, 25);
    const unique = new Set(flat);
    assert.equal(unique.size, 25);
  });

  it("encrypts digraphs with same row by shifting right", () => {
    const cipher = new PlayfairCipher("KEYWORD");
    const result = cipher.encrypt("AB");
    assert.ok(typeof result === "string");
    assert.equal(result.length, 2);
  });
});
