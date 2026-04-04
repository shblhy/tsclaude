/**
 * BurrowsWheelerTransform - BWT for data compression preprocessing.
 * Transforms text to enable better compression by grouping similar characters.
 * Input should end with a sentinel character (e.g. '$') smaller than all others.
 */

/** BWT encode: returns last-column output and original row index */
export function bwtEncode(text: string): { output: string; index: number } {
  const n = text.length;
  const rotations = Array.from({ length: n }, (_, i) => text.slice(i) + text.slice(0, i));
  rotations.sort();
  const output = rotations.map(r => r[n - 1]).join('');
  const index = rotations.findIndex(r => r === text);
  return { output, index };
}

/** BWT decode: recovers original text from last column and original row index */
export function bwtDecode(lastCol: string, index: number): string {
  const n = lastCol.length;
  // Build first column by sorting last column
  const firstCol = lastCol.split('').sort().join('');
  // Build rank arrays for last column
  const rank: number[] = new Array(n).fill(0);
  const countL = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const ch = lastCol[i];
    rank[i] = countL.get(ch) ?? 0;
    countL.set(ch, (countL.get(ch) ?? 0) + 1);
  }
  // Find start position of each character in first column
  const start = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const ch = firstCol[i];
    if (!start.has(ch)) start.set(ch, i);
  }
  // Build T (LF-mapping): T[i] = row in sorted matrix that follows row i
  const T: number[] = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    T[i] = (start.get(lastCol[i]) ?? 0) + rank[i];
  }
  // Reconstruct by following T forward from index
  const result: string[] = [];
  let row = index;
  for (let i = 0; i < n; i++) {
    result.push(lastCol[row]);
    row = T[row];
  }
  // result is reversed suffix rotation, reverse to get original
  result.reverse();
  return result.join('');
}
