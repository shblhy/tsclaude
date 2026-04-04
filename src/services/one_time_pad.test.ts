import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { OneTimePad } from "./one_time_pad.js";

describe("OneTimePad", () => {
  it("encrypts and decrypts with same key", () => {
    const otp = new OneTimePad();
    const msg = "HELLO";
    const key = otp.generateKey(msg.length);
    const enc = otp.encrypt(msg, key);
    assert.equal(otp.decrypt(enc, key), msg);
  });

  it("produces different ciphertext each time", () => {
    const otp = new OneTimePad();
    const msg = "HELLO";
    const key1 = otp.generateKey(msg.length);
    const key2 = otp.generateKey(msg.length);
    const enc1 = otp.encrypt(msg, key1);
    const enc2 = otp.encrypt(msg, key2);
    // Very likely different
    assert.ok(enc1 !== enc2 || key1 === key2);
  });

  it("throws if key length does not match", () => {
    const otp = new OneTimePad();
    assert.throws(() => otp.encrypt("HELLO", "AB"), /key length/i);
  });

  it("generated key has correct length", () => {
    const otp = new OneTimePad();
    assert.equal(otp.generateKey(10).length, 10);
  });

  it("ciphertext has same length as plaintext", () => {
    const otp = new OneTimePad();
    const msg = "CRYPTOGRAPHY";
    const key = otp.generateKey(msg.length);
    assert.equal(otp.encrypt(msg, key).length, msg.length);
  });
});
