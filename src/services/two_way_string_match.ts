/**
 * Two-Way String Matching Algorithm (Crochemore & Rytter, 1991).
 * O(n + m) time, O(1) extra space. Works by factoring the pattern
 * into two halves at the "critical factorization" point and searching
 * left-to-right using a combination of forward and backward comparisons.
 */

/** Compute the maximal suffix and its period. */
function maxSuffix(pattern: string, isLess: (a: string, b: string) => boolean): [number, number] {
  const m = pattern.length;
  let ms = -1; // maximal suffix index
  let j = 0;
  let k = 1;
  let p = 1; // period

  while (j + k < m) {
    const a = pattern[j + k];
    const b = pattern[ms + k];
    if (a === b) {
      k++;
      if (k > p) {
        p = k;
        k = 1;
      }
    } else if (isLess(a, b)) {
      j = j + k;
      k = 1;
      p = j - ms;
    } else {
      ms = j;
      j = ms + 1;
      k = 1;
      p = 1;
    }
  }
  return [ms, p];
}

function criticalFactorization(pattern: string): [number, number] {
  const [ms1, p1] = maxSuffix(pattern, (a, b) => a < b);
  const [ms2, p2] = maxSuffix(pattern, (a, b) => a > b);
  if (ms1 >= ms2) return [ms1 + 1, p1];
  return [ms2 + 1, p2];
}

/** Find first occurrence of pattern in text. Returns -1 if not found. */
export function twoWaySearch(text: string, pattern: string): number {
  const n = text.length;
  const m = pattern.length;
  if (m === 0) return 0;
  if (m > n) return -1;

  const [l, p] = criticalFactorization(pattern);
  let i = 0;
  let memory = -1;

  // Check if the two halves form a periodic pattern
  let isGood = true;
  for (let k = 0; k < l; k++) {
    if (pattern[k] !== pattern[k + p]) {
      isGood = false;
      break;
    }
  }

  if (isGood) {
    // Periodic case
    while (i <= n - m) {
      let j = Math.max(l, memory + 1);
      while (j < m && pattern[j] === text[i + j]) j++;
      if (j < m) {
        i += j - l + 1;
        memory = -1;
      } else {
        let k = l - 1;
        while (k > memory && pattern[k] === text[i + k]) k--;
        if (k <= memory) return i;
        i += p;
        memory = m - p - 1;
      }
    }
  } else {
    // Non-periodic case
    while (i <= n - m) {
      let j = l;
      while (j < m && pattern[j] === text[i + j]) j++;
      if (j < m) {
        i += j - l + 1;
      } else {
        let k = l - 1;
        while (k >= 0 && pattern[k] === text[i + k]) k--;
        if (k < 0) return i;
        i += l + 1;
      }
    }
  }
  return -1;
}

/** Find all occurrences of pattern in text. */
export function twoWaySearchAll(text: string, pattern: string): number[] {
  const results: number[] = [];
  const n = text.length;
  const m = pattern.length;
  if (m === 0) return [0];

  let offset = 0;
  while (offset <= n - m) {
    const pos = twoWaySearch(text.slice(offset), pattern);
    if (pos === -1) break;
    results.push(offset + pos);
    offset += offset + pos + 1;
  }
  return results;
}
