// LZW (Lempel-Ziv-Welch) compression algorithm
// Builds a dictionary of patterns while encoding

export function lzwCompress(input: string): number[] {
  if (input.length === 0) return [];

  // Initialize dictionary with single characters (0-255)
  const dict = new Map<string, number>();
  for (let i = 0; i < 256; i++) {
    dict.set(String.fromCharCode(i), i);
  }

  const output: number[] = [];
  let w = "";
  let dictSize = 256;

  for (const c of input) {
    const wc = w + c;
    if (dict.has(wc)) {
      w = wc;
    } else {
      output.push(dict.get(w)!);
      dict.set(wc, dictSize++);
      w = c;
    }
  }

  if (w !== "") {
    output.push(dict.get(w)!);
  }

  return output;
}

export function lzwDecompress(codes: number[]): string {
  if (codes.length === 0) return "";

  // Initialize dictionary with single characters
  const dict = new Map<number, string>();
  for (let i = 0; i < 256; i++) {
    dict.set(i, String.fromCharCode(i));
  }

  let dictSize = 256;
  let w = dict.get(codes[0])!;
  let result = w;

  for (let i = 1; i < codes.length; i++) {
    const code = codes[i];
    let entry: string;

    if (dict.has(code)) {
      entry = dict.get(code)!;
    } else if (code === dictSize) {
      // Special case: code not yet in dictionary
      entry = w + w[0];
    } else {
      throw new Error(`Invalid LZW code: ${code}`);
    }

    result += entry;
    dict.set(dictSize++, w + entry[0]);
    w = entry;
  }

  return result;
}
