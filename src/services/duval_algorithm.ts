/**
 * Duval Algorithm for Lyndon Factorization
 *
 * A Lyndon word is a string that is strictly smaller than all of its proper
 * suffixes (equivalently, the unique lexicographically smallest rotation of
 * itself).
 *
 * Duval's algorithm decomposes any string s into a non-increasing concatenation
 * of Lyndon words in O(n) time and O(1) extra space.
 *
 * Also provides:
 *   - minRotation: finds the lexicographically smallest rotation of s.
 *   - isLyndonWord: tests whether s is a Lyndon word.
 */

/** Returns the Lyndon factorization of s as an array of Lyndon words. */
export function lyndonDecomposition(s: string): string[] {
  const result: string[] = [];
  const n = s.length;
  let i = 0;
  while (i < n) {
    let j = i;
    let k = i + 1;
    while (k < n && s[j] <= s[k]) {
      if (s[j] < s[k]) j = i;
      else j++;
      k++;
    }
    const len = k - j; // length of the Lyndon word
    while (i <= j) {
      result.push(s.slice(i, i + len));
      i += len;
    }
  }
  return result;
}

/**
 * Returns the lexicographically smallest rotation of s.
 * Uses the Booth's algorithm which runs in O(n).
 */
export function minRotation(s: string): string {
  const n = s.length;
  const ss = s + s; // doubled string
  const f = new Int32Array(2 * n).fill(-1);
  let k = 0; // current best starting position
  for (let j = 1; j < 2 * n; j++) {
    let i = f[j - k - 1];
    while (i !== -1 && ss[j] !== ss[k + i + 1]) {
      if (ss[j] < ss[k + i + 1]) k = j - i - 1;
      i = f[i];
    }
    if (ss[j] !== ss[k + i + 1]) {
      if (ss[j] < ss[k]) k = j;
      f[j - k] = -1;
    } else {
      f[j - k] = i + 1;
    }
  }
  return s.slice(k) + s.slice(0, k);
}

/** Returns true if s is a Lyndon word (strictly smaller than all proper suffixes). */
export function isLyndonWord(s: string): boolean {
  if (s.length === 0) return false;
  if (s.length === 1) return true;
  for (let i = 1; i < s.length; i++) {
    if (s >= s.slice(i)) return false;
  }
  return true;
}
