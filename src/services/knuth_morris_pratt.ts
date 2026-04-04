/** Knuth-Morris-Pratt string matching algorithm. O(n+m) time. */

/** Build KMP failure function (partial match table). */
export function kmpBuildTable(pattern: string): number[] {
  const m = pattern.length;
  const table = new Array<number>(m).fill(0);
  let k = 0;
  for (let i = 1; i < m; i++) {
    while (k > 0 && pattern[k] !== pattern[i]) k = table[k - 1];
    if (pattern[k] === pattern[i]) k++;
    table[i] = k;
  }
  return table;
}

/** Find the first occurrence of pattern in text. Returns index or -1. */
export function kmpSearch(text: string, pattern: string): number {
  if (pattern.length === 0) return 0;
  if (text.length === 0) return -1;
  const table = kmpBuildTable(pattern);
  let k = 0;
  for (let i = 0; i < text.length; i++) {
    while (k > 0 && pattern[k] !== text[i]) k = table[k - 1];
    if (pattern[k] === text[i]) k++;
    if (k === pattern.length) return i - pattern.length + 1;
  }
  return -1;
}

/** Find all occurrences of pattern in text. Returns array of start indices. */
export function kmpSearchAll(text: string, pattern: string): number[] {
  if (pattern.length === 0) return [];
  const results: number[] = [];
  const table = kmpBuildTable(pattern);
  let k = 0;
  for (let i = 0; i < text.length; i++) {
    while (k > 0 && pattern[k] !== text[i]) k = table[k - 1];
    if (pattern[k] === text[i]) k++;
    if (k === pattern.length) {
      results.push(i - pattern.length + 1);
      k = table[k - 1];
    }
  }
  return results;
}
