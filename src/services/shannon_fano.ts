// Shannon-Fano coding: top-down recursive prefix-free code assignment
export interface ShannonFanoResult {
  codes: Map<string, string>;
  encoded: string;
}

function buildCodes(
  symbols: Array<[string, number]>,
  prefix: string,
  codes: Map<string, string>
): void {
  if (symbols.length === 1) {
    // Single character: assign at least 1 bit
    codes.set(symbols[0][0], prefix || "0");
    return;
  }
  if (symbols.length === 0) return;

  // Sort by frequency descending
  symbols.sort((a, b) => b[1] - a[1]);

  // Find split point that minimizes difference between two halves
  const total = symbols.reduce((s, [, f]) => s + f, 0);
  let sum = 0;
  let bestSplit = 1;
  let bestDiff = Infinity;

  for (let i = 0; i < symbols.length - 1; i++) {
    sum += symbols[i][1];
    const diff = Math.abs(sum - (total - sum));
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i + 1;
    }
  }

  buildCodes(symbols.slice(0, bestSplit), prefix + "0", codes);
  buildCodes(symbols.slice(bestSplit), prefix + "1", codes);
}

export function shannonFanoEncode(text: string): ShannonFanoResult {
  if (!text) return { codes: new Map(), encoded: "" };

  // Build frequency table
  const freq = new Map<string, number>();
  for (const ch of text) freq.set(ch, (freq.get(ch) || 0) + 1);

  const symbols = Array.from(freq.entries());
  const codes = new Map<string, string>();
  buildCodes(symbols, "", codes);

  const encoded = Array.from(text).map((ch) => codes.get(ch)!).join("");
  return { codes, encoded };
}

export function shannonFanoDecode(encoded: string, codes: Map<string, string>): string {
  if (!encoded) return "";

  // Build reverse map
  const reverseMap = new Map<string, string>();
  for (const [ch, code] of codes) reverseMap.set(code, ch);

  let result = "";
  let current = "";
  for (const bit of encoded) {
    current += bit;
    if (reverseMap.has(current)) {
      result += reverseMap.get(current);
      current = "";
    }
  }
  return result;
}
