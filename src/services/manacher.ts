/**
 * Manacher's algorithm for finding all palindromic substrings.
 * Time: O(n), Space: O(n)
 */

/**
 * Compute palindrome radii array using Manacher's algorithm on transformed string.
 * Returns array where radii[i] = length of longest palindrome centered at i.
 * Works on odd-length palindromes in original string.
 */
export function manacher(s: string): number[] {
  const n = s.length;
  const radii = new Array<number>(n).fill(0);
  let center = 0;
  let right = 0;
  for (let i = 0; i < n; i++) {
    let mirror = 2 * center - i;
    if (i < right) {
      radii[i] = Math.min(right - i, radii[mirror]);
    }
    // Expand around center i
    let a = i - (radii[i] + 1);
    let b = i + (radii[i] + 1);
    while (a >= 0 && b < n && s[a] === s[b]) {
      radii[i]++;
      a--;
      b++;
    }
    radii[i]++; // include center itself
    if (i + radii[i] - 1 > right) {
      center = i;
      right = i + radii[i] - 1;
    }
  }
  return radii;
}

/**
 * Find the longest palindromic substring using Manacher on transformed string.
 */
export function longestPalindrome(s: string): string {
  if (s.length === 0) return '';
  // Transform: insert '#' between chars and at boundaries
  const t = '#' + s.split('').join('#') + '#';
  const n = t.length;
  const p = new Array<number>(n).fill(0);
  let center = 0;
  let right = 0;
  for (let i = 0; i < n; i++) {
    const mirror = 2 * center - i;
    if (i < right) p[i] = Math.min(right - i, p[mirror]);
    let a = i - (p[i] + 1);
    let b = i + (p[i] + 1);
    while (a >= 0 && b < n && t[a] === t[b]) {
      p[i]++;
      a--;
      b++;
    }
    if (i + p[i] > right) {
      center = i;
      right = i + p[i];
    }
  }
  // Find max
  let maxLen = 0;
  let maxCenter = 0;
  for (let i = 0; i < n; i++) {
    if (p[i] > maxLen) {
      maxLen = p[i];
      maxCenter = i;
    }
  }
  const start = (maxCenter - maxLen) / 2;
  return s.slice(start, start + maxLen);
}

/**
 * Count total number of palindromic substrings.
 */
export function countPalindromes(s: string): number {
  const t = '#' + s.split('').join('#') + '#';
  const n = t.length;
  const p = new Array<number>(n).fill(0);
  let center = 0;
  let right = 0;
  for (let i = 0; i < n; i++) {
    const mirror = 2 * center - i;
    if (i < right) p[i] = Math.min(right - i, p[mirror]);
    let a = i - (p[i] + 1);
    let b = i + (p[i] + 1);
    while (a >= 0 && b < n && t[a] === t[b]) {
      p[i]++;
      a--;
      b++;
    }
    if (i + p[i] > right) {
      center = i;
      right = i + p[i];
    }
  }
  let count = 0;
  for (let i = 0; i < n; i++) {
    // p[i] is the radius; number of palindromes centered here = ceil(p[i]/2)
    count += Math.floor((p[i] + 1) / 2);
  }
  return count;
}
