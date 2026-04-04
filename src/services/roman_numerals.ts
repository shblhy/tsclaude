/**
 * Roman Numerals
 *
 * Converts between integers (1-3999) and standard Roman numeral strings.
 * Uses the subtractive notation (IV=4, IX=9, XL=40, etc.).
 */

const TABLE: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
  [100, "C"],  [90, "XC"],  [50, "L"],  [40, "XL"],
  [10, "X"],   [9, "IX"],   [5, "V"],   [4, "IV"],  [1, "I"],
];

/** Converts a positive integer (1–3999) to a Roman numeral string. */
export function toRoman(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) {
    throw new RangeError("n must be an integer between 1 and 3999");
  }
  let result = "";
  for (const [val, sym] of TABLE) {
    while (n >= val) {
      result += sym;
      n -= val;
    }
  }
  return result;
}

/** Converts a Roman numeral string to an integer. */
export function fromRoman(s: string): number {
  const map: Record<string, number> = {
    I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000,
  };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = map[s[i]];
    const next = map[s[i + 1]];
    if (cur === undefined) throw new Error(`Invalid character: ${s[i]}`);
    if (next && cur < next) total -= cur;
    else total += cur;
  }
  return total;
}

/**
 * Returns true if s is a valid standard Roman numeral (1–3999).
 * Validates by round-tripping through toRoman.
 */
export function isValidRoman(s: string): boolean {
  if (!s || !/^[IVXLCDM]+$/.test(s)) return false;
  try {
    const n = fromRoman(s);
    if (n < 1 || n > 3999) return false;
    return toRoman(n) === s;
  } catch {
    return false;
  }
}
