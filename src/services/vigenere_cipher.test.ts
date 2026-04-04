import { vigenereEncrypt, vigenereDecrypt } from "./vigenere_cipher";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("VigenereCipher", () => {
  it("encrypts correctly", () => {
    // key=KEY, plain=ATTACKATDAWN
    assert.strictEqual(vigenereEncrypt("ATTACKATDAWN", "KEY"), "KXRKGIKXBKAL");
  });

  it("decrypts correctly", () => {
    assert.strictEqual(vigenereDecrypt("KXRKGIKXBKAL", "KEY"), "ATTACKATDAWN");
  });

  it("round-trip preserves message", () => {
    const msg = "HELLO WORLD";
    const key = "SECRET";
    const enc = vigenereEncrypt(msg, key);
    assert.strictEqual(vigenereDecrypt(enc, key), msg);
  });

  it("preserves non-alpha characters and case", () => {
    const enc = vigenereEncrypt("Hello, World!", "key");
    const dec = vigenereDecrypt(enc, "key");
    assert.strictEqual(dec, "Hello, World!");
  });
});
