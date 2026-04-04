/**
 * ArithmeticCoding - Arithmetic compression encoding/decoding
 * Encodes a sequence of symbols into a single floating-point value in [0,1).
 */

export type FreqModel = Map<string, number>;

/** Build frequency model from input text */
export function buildFreqModel(text: string): FreqModel {
  const freq = new Map<string, number>();
  for (const ch of text) {
    freq.set(ch, (freq.get(ch) ?? 0) + 1);
  }
  return freq;
}

/** Build cumulative probability intervals from frequency model */
function buildIntervals(model: FreqModel): Map<string, [number, number]> {
  const total = [...model.values()].reduce((a, b) => a + b, 0);
  const intervals = new Map<string, [number, number]>();
  const symbols = [...model.keys()].sort();
  let cum = 0;
  for (const sym of symbols) {
    const prob = (model.get(sym) ?? 0) / total;
    intervals.set(sym, [cum, cum + prob]);
    cum += prob;
  }
  return intervals;
}

/** Arithmetic encode: returns a value in [0,1) representing the text */
export function arithmeticEncode(text: string, model: FreqModel): number {
  const intervals = buildIntervals(model);
  let low = 0;
  let high = 1;
  for (const ch of text) {
    const range = high - low;
    const [lo, hi] = intervals.get(ch)!;
    high = low + range * hi;
    low = low + range * lo;
  }
  return (low + high) / 2;
}

/** Arithmetic decode: recovers original text from encoded value */
export function arithmeticDecode(value: number, model: FreqModel, length: number): string {
  const intervals = buildIntervals(model);
  let result = '';
  let v = value;
  for (let i = 0; i < length; i++) {
    for (const [sym, [lo, hi]] of intervals) {
      if (v >= lo && v < hi) {
        result += sym;
        v = (v - lo) / (hi - lo);
        break;
      }
    }
  }
  return result;
}
