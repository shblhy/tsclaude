// Burrows-Wheeler Transform: reversible permutation that groups similar chars

export interface BWTResult { transformed: string; primaryIndex: number; }

export function bwtEncode(s: string): BWTResult {
  const n = s.length;
  // Build all rotations sorted
  const indices = Array.from({ length: n }, (_, i) => i);
  indices.sort((a, b) => {
    for (let i = 0; i < n; i++) {
      const ca = s[(a + i) % n], cb = s[(b + i) % n];
      if (ca < cb) return -1;
      if (ca > cb) return 1;
    }
    return 0;
  });

  const transformed = indices.map(i => s[(i + n - 1) % n]).join("");
  const primaryIndex = indices.indexOf(0);
  return { transformed, primaryIndex };
}

export function bwtDecode(transformed: string, primaryIndex: number): string {
  const n = transformed.length;
  // Build F column (sorted) and LF mapping
  const chars = transformed.split("").map((c, i) => ({ c, i }));
  chars.sort((a, b) => a.c < b.c ? -1 : a.c > b.c ? 1 : a.i - b.i);

  const lf = new Int32Array(n);
  for (let i = 0; i < n; i++) lf[chars[i].i] = i;

  const result: string[] = [];
  let row = primaryIndex;
  for (let i = 0; i < n; i++) {
    result.push(chars[row].c);
    row = lf[row];
  }
  return result.reverse().join("");
}
