// Manacher's Algorithm: O(n) all palindromic substrings
// Returns radius array for transformed string #a#b#a#...
export function manacher(s: string): number[] {
  const t = '#' + s.split('').join('#') + '#';
  const n = t.length;
  const p = new Array(n).fill(0);
  let c = 0, r = 0;
  for (let i = 0; i < n; i++) {
    const mirror = 2 * c - i;
    if (i < r) p[i] = Math.min(r - i, p[mirror]);
    while (i + p[i] + 1 < n && i - p[i] - 1 >= 0 && t[i + p[i] + 1] === t[i - p[i] - 1])
      p[i]++;
    if (i + p[i] > r) { c = i; r = i + p[i]; }
  }
  return p;
}

export function longestPalindrome(s: string): string {
  if (!s.length) return '';
  const t = '#' + s.split('').join('#') + '#';
  const p = manacher(s);
  let maxLen = 0, center = 0;
  for (let i = 0; i < p.length; i++)
    if (p[i] > maxLen) { maxLen = p[i]; center = i; }
  // center in transformed string: actual start = (center - maxLen) / 2
  const start = (center - maxLen) / 2;
  return s.slice(start, start + maxLen);
}

export function countPalindromes(s: string): number {
  const p = manacher(s);
  let count = 0;
  for (const r of p) count += Math.floor((r + 1) / 2);
  return count;
}
