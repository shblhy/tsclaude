import { caesarEncrypt, caesarDecrypt, caesarCrack } from "./caesar_cipher";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("CaesarCipher", () => {
  it("encrypts with positive shift", () => {
    assert.strictEqual(caesarEncrypt("HELLO", 3), "KHOOR");
    assert.strictEqual(caesarEncrypt("ABC", 1), "BCD");
    assert.strictEqual(caesarEncrypt("XYZ", 3), "ABC");
  });

  it("decrypts correctly", () => {
    assert.strictEqual(caesarDecrypt("KHOOR", 3), "HELLO");
    assert.strictEqual(caesarDecrypt("BCD", 1), "ABC");
  });

  it("preserves non-alpha characters", () => {
    assert.strictEqual(caesarEncrypt("Hello, World!", 13), "Uryyb, Jbeyq!");
  });

  it("caesarCrack finds the shift using frequency analysis", () => {
    const plain =
      "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG";
    const shift = 7;
    const cipher = caesarEncrypt(plain, shift);
    const result = caesarCrack(cipher);
    assert.strictEqual(result.shift, shift);
    assert.strictEqual(result.plaintext, plain);
  });

  it("handles lowercase", () => {
    assert.strictEqual(caesarEncrypt("hello", 3), "khoor");
  });
});
