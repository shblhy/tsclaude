import { strict as assert } from "assert";
import { test } from "node:test";
import { rANSEncode, rANSDecode } from "./rans_coding.js";

test("rANS: roundtrip simple symbol sequence", () => {
  // Symbols: 0='a'(prob 1/2), 1='b'(prob 1/4), 2='c'(prob 1/4)
  const freqs = [2, 1, 1]; // frequencies summing to 4
  const input = [0, 1, 0, 2, 0, 0, 1];
  const encoded = rANSEncode(input, freqs);
  const decoded = rANSDecode(encoded, freqs, input.length);
  assert.deepEqual(decoded, input);
});

test("rANS: single symbol", () => {
  const freqs = [4];
  const input = [0, 0, 0, 0];
  const encoded = rANSEncode(input, freqs);
  const decoded = rANSDecode(encoded, freqs, 4);
  assert.deepEqual(decoded, input);
});

test("rANS: two equally probable symbols", () => {
  const freqs = [2, 2]; // 50/50
  const input = [0, 1, 0, 1, 1, 0];
  const encoded = rANSEncode(input, freqs);
  const decoded = rANSDecode(encoded, freqs, input.length);
  assert.deepEqual(decoded, input);
});

test("rANS: empty input", () => {
  const freqs = [1, 1];
  const encoded = rANSEncode([], freqs);
  const decoded = rANSDecode(encoded, freqs, 0);
  assert.deepEqual(decoded, []);
});

test("rANS: highly skewed distribution", () => {
  const freqs = [7, 1]; // 87.5% vs 12.5%
  const input = [0, 0, 0, 1, 0, 0, 0, 1, 0];
  const encoded = rANSEncode(input, freqs);
  const decoded = rANSDecode(encoded, freqs, input.length);
  assert.deepEqual(decoded, input);
});

test("rANS: state is a positive integer", () => {
  const freqs = [2, 2];
  const input = [0, 1, 0];
  const encoded = rANSEncode(input, freqs);
  assert.ok(typeof encoded === "number" || typeof encoded === "bigint");
  assert.ok(Number(encoded) > 0);
});
