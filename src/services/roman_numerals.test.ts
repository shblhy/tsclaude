import { toRoman, fromRoman, isValidRoman } from "./roman_numerals";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("RomanNumerals", () => {
  it("converts integers to Roman numerals", () => {
    assert.strictEqual(toRoman(1), "I");
    assert.strictEqual(toRoman(4), "IV");
    assert.strictEqual(toRoman(9), "IX");
    assert.strictEqual(toRoman(14), "XIV");
    assert.strictEqual(toRoman(40), "XL");
    assert.strictEqual(toRoman(90), "XC");
    assert.strictEqual(toRoman(400), "CD");
    assert.strictEqual(toRoman(900), "CM");
    assert.strictEqual(toRoman(1994), "MCMXCIV");
    assert.strictEqual(toRoman(3999), "MMMCMXCIX");
  });

  it("converts Roman numerals to integers", () => {
    assert.strictEqual(fromRoman("III"), 3);
    assert.strictEqual(fromRoman("IV"), 4);
    assert.strictEqual(fromRoman("XIV"), 14);
    assert.strictEqual(fromRoman("MCMXCIV"), 1994);
    assert.strictEqual(fromRoman("MMMCMXCIX"), 3999);
  });

  it("validates Roman numeral strings", () => {
    assert.strictEqual(isValidRoman("XIV"), true);
    assert.strictEqual(isValidRoman("MCMXCIV"), true);
    assert.strictEqual(isValidRoman("IIII"), false); // IIII not standard
    assert.strictEqual(isValidRoman("VV"), false);
    assert.strictEqual(isValidRoman(""), false);
  });

  it("throws on out-of-range input", () => {
    assert.throws(() => toRoman(0), RangeError);
    assert.throws(() => toRoman(4000), RangeError);
  });
});
