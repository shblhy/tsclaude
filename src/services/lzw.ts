// LZW (Lempel-Ziv-Welch) lossless compression
// Encodes text as a sequence of dictionary codes.
// Dictionary starts with single-character entries (ASCII 0-255).

const INITIAL_SIZE = 256;

/**
 * LZW encoding: returns array of dictionary codes.
 */
export function lzwEncode(input: string): number[] {
  if (input.length === 0) return [];

  // Initialize dictionary with single characters
  const dict = new Map<string, number>();
  for (let i = 0; i < INITIAL_SIZE; i++) {
    dict.set(String.fromCharCode(i), i);
  }
  let nextCode = INITIAL_SIZE;

  const codes: number[] = [];
  let w = input[0];

  for (let i = 1; i < input.length; i++) {
    const c = input[i];
    const wc = w + c;
    if (dict.has(wc)) {
      w = wc;
    } else {
      codes.push(dict.get(w)!);
      dict.set(wc, nextCode++);
      w = c;
    }
  }
  codes.push(dict.get(w)!);
  return codes;
}

/**
 * LZW decoding: reconstructs original string from codes.
 */
export function lzwDecode(codes: number[]): string {
  if (codes.length === 0) return "";

  // Initialize dictionary
  const dict = new Map<number, string>();
  for (let i = 0; i < INITIAL_SIZE; i++) {
    dict.set(i, String.fromCharCode(i));
  }
  let nextCode = INITIAL_SIZE;

  let result = dict.get(codes[0])!;
  let w = result;

  for (let i = 1; i < codes.length; i++) {
    const code = codes[i];
    let entry: string;
    if (dict.has(code)) {
      entry = dict.get(code)!;
    } else if (code === nextCode) {
      // Special case: code not yet in dictionary
      entry = w + w[0];
    } else {
      throw new Error(`Invalid LZW code: ${code}`);
    }
    result += entry;
    dict.set(nextCode++, w + entry[0]);
    w = entry;
  }
  return result;
}
