import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { numberToWords } from "./number_to_words.js";

describe("NumberToWords", () => {
  it("converts single digits", () => {
    assert.equal(numberToWords(0), "zero");
    assert.equal(numberToWords(5), "five");
    assert.equal(numberToWords(9), "nine");
  });

  it("converts teens", () => {
    assert.equal(numberToWords(11), "eleven");
    assert.equal(numberToWords(13), "thirteen");
    assert.equal(numberToWords(19), "nineteen");
  });

  it("converts tens", () => {
    assert.equal(numberToWords(20), "twenty");
    assert.equal(numberToWords(42), "forty two");
    assert.equal(numberToWords(99), "ninety nine");
  });

  it("converts hundreds", () => {
    assert.equal(numberToWords(100), "one hundred");
    assert.equal(numberToWords(115), "one hundred fifteen");
    assert.equal(numberToWords(999), "nine hundred ninety nine");
  });

  it("converts thousands", () => {
    assert.equal(numberToWords(1000), "one thousand");
    assert.equal(numberToWords(1001), "one thousand one");
    assert.equal(numberToWords(12345), "twelve thousand three hundred forty five");
  });

  it("converts millions", () => {
    assert.equal(numberToWords(1000000), "one million");
    assert.equal(numberToWords(1000001), "one million one");
  });

  it("converts negative numbers", () => {
    assert.equal(numberToWords(-5), "negative five");
    assert.equal(numberToWords(-100), "negative one hundred");
  });
});
