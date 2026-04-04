/**
 * Boyer-Moore string search using Bad Character heuristic.
 * O(n/m) best case, O(nm) worst case. Returns all occurrence positions.
 */
export function boyerMooreSearch(text: string, pattern: string): number[] {
  const n = text.length, m = pattern.length;
  if (m === 0 || m > n) return [];

  // Bad character table: last occurrence of each char in pattern
  const bad = new Map<string, number>();
  for (let i = 0; i < m; i++) bad.set(pattern[i], i);

  const result: number[] = [];
  let s = 0; // shift of pattern relative to text

  while (s <= n - m) {
    let j = m - 1;
    while (j >= 0 && pattern[j] === text[s + j]) j--;
    if (j < 0) {
      result.push(s);
      // Shift by 1 to find overlapping occurrences
      s += 1;
    } else {
      const bc = bad.get(text[s + j]) ?? -1;
      s += Math.max(1, j - bc);
    }
  }
  return result;
}
