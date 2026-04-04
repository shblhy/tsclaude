/**
 * Sunday's Quick Search algorithm - faster than Boyer-Moore in practice.
 * Uses the character AFTER the current window for shift calculation.
 * O(n/m) best case, simple to implement.
 */
export function sundaySearch(text: string, pattern: string): number[] {
  const n = text.length, m = pattern.length;
  if (m === 0 || m > n) return [];

  // Shift table: rightmost occurrence of char in pattern
  const shift = new Map<string, number>();
  for (let i = 0; i < m; i++) shift.set(pattern[i], m - i);
  // Default shift if char not in pattern
  const defaultShift = m + 1;

  const result: number[] = [];
  let pos = 0;

  while (pos <= n - m) {
    let j = 0;
    while (j < m && pattern[j] === text[pos + j]) j++;
    if (j === m) {
      result.push(pos);
      pos++; // continue for overlapping occurrences
    } else {
      // Look at character just after the window
      if (pos + m >= n) break;
      const nextChar = text[pos + m];
      pos += shift.get(nextChar) ?? defaultShift;
    }
  }
  return result;
}
