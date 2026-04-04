import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fibonacciEncode, fibonacciDecode, encodeSequence, decodeSequence } from "./fibonacci_coding.js";

describe("FibonacciCoding", () => {
  it("should encode positive integer to fibonacci code", () => {
    // Zeckendorf: 1 = F(2) -> "11"
    assert.equal(fibonacciEncode(1), "11");
    // 2 = F(3) -> "011"
    assert.equal(fibonacciEncode(2), "011");
    // 3 = F(4) -> "0011"
    assert.equal(fibonacciEncode(3), "0011");
    // 4 = F(3)+F(2) -> but that's 2+1=3, 4 = F(4)+F(2)? No: 4=3+1 -> "1011"
    assert.equal(fibonacciEncode(4), "1011");
  });

  it("should decode fibonacci code to integer", () => {
    assert.equal(fibonacciDecode("11"), 1);
    assert.equal(fibonacciDecode("011"), 2);
    assert.equal(fibonacciDecode("0011"), 3);
    assert.equal(fibonacciDecode("1011"), 4);
  });

  it("should round-trip encode-decode for various numbers", () => {
    for (let n = 1; n <= 50; n++) {
      const encoded = fibonacciEncode(n);
      const decoded = fibonacciDecode(encoded);
      assert.equal(decoded, n, `Round-trip failed for n=${n}: encoded=${encoded}`);
    }
  });

  it("should encode sequence with delimiters", () => {
    const encoded = encodeSequence([1, 2, 3]);
    // Each ends with "11", concatenated
    assert.ok(encoded.includes("11"));
  });

  it("should decode sequence from concatenated codes", () => {
    const numbers = [5, 10, 15, 20];
    const encoded = encodeSequence(numbers);
    const decoded = decodeSequence(encoded);
    assert.deepEqual(decoded, numbers);
  });
});
