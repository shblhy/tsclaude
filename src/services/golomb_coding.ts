// Golomb coding: variable-length encoding for non-negative integers
// Particularly efficient for geometrically distributed values
// For m=2^k (Rice coding), remainder is k bits; otherwise truncated binary

function unaryEncode(q: number): string {
  return "0".repeat(q) + "1";
}

function unaryDecode(s: string): [number, number] {
  let i = 0;
  while (i < s.length && s[i] === "0") i++;
  return [i, i + 1]; // value, chars consumed
}

export function golombEncode(n: number, m: number): string {
  if (m < 1) throw new Error("m must be >= 1");
  if (n < 0) throw new Error("n must be non-negative");
  const q = Math.floor(n / m);
  const r = n % m;
  const unary = unaryEncode(q);

  // For remainder encoding: truncated binary
  const k = Math.floor(Math.log2(m));
  const threshold = (1 << (k + 1)) - m; // 2^(k+1) - m

  let remainder: string;
  if (k === 0 && threshold === 1) {
    // m=1: no remainder needed (r is always 0)
    remainder = "";
  } else if (r < threshold) {
    // Encode r in k bits
    remainder = r.toString(2).padStart(k, "0");
  } else {
    // Encode (r + threshold) in k+1 bits
    remainder = (r + threshold).toString(2).padStart(k + 1, "0");
  }

  return unary + remainder;
}

export function golombDecode(encoded: string, m: number): number {
  if (m < 1) throw new Error("m must be >= 1");

  // Decode unary part
  const [q, consumed] = unaryDecode(encoded);
  const rest = encoded.slice(consumed);

  const k = Math.floor(Math.log2(m));
  const threshold = (1 << (k + 1)) - m;

  let r: number;
  if (k === 0) {
    r = 0;
  } else {
    // Try to read k bits first
    const firstK = parseInt(rest.slice(0, k), 2);
    if (firstK < threshold) {
      r = firstK;
    } else {
      // Read k+1 bits
      const fullVal = parseInt(rest.slice(0, k + 1), 2);
      r = fullVal - threshold;
    }
  }

  return q * m + r;
}
