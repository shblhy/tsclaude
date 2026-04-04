/**
 * KMP (Knuth-Morris-Pratt) string matching algorithm.
 * Time: O(n+m), Space: O(m)
 */

export function kmpBuildFailure(pattern: string): number[] {
  const m = pattern.length;
  const fail = new Array<number>(m).fill(0);
  let k = 0;
  for (let i = 1; i < m; i++) {
    while (k > 0 && pattern[k] !== pattern[i]) k = fail[k - 1];
    if (pattern[k] === pattern[i]) k++;
    fail[i] = k;
  }
  return fail;
}

export function kmpSearch(text: string, pattern: string): number {
  if (pattern.length === 0) return 0;
  const n = text.length;
  const m = pattern.length;
  if (m > n) return -1;
  const fail = kmpBuildFailure(pattern);
  let k = 0;
  for (let i = 0; i < n; i++) {
    while (k > 0 && pattern[k] !== text[i]) k = fail[k - 1];
    if (pattern[k] === text[i]) k++;
    if (k === m) return i - m + 1;
  }
  return -1;
}

export function kmpFindAll(text: string, pattern: string): number[] {
  if (pattern.length === 0) return [];
  const n = text.length;
  const m = pattern.length;
  const fail = kmpBuildFailure(pattern);
  const results: number[] = [];
  let k = 0;
  for (let i = 0; i < n; i++) {
    while (k > 0 && pattern[k] !== text[i]) k = fail[k - 1];
    if (pattern[k] === text[i]) k++;
    if (k === m) {
      results.push(i - m + 1);
      k = fail[k - 1];
    }
  }
  return results;
}
