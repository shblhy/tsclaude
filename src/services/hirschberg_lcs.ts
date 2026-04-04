/**
 * Hirschberg's algorithm for Longest Common Subsequence.
 * O(mn) time, O(min(m,n)) space using divide-and-conquer.
 * Returns the actual LCS as an array of characters.
 */
export function hirschbergLCS(a: string | string[], b: string | string[]): string[] {
  const A = Array.isArray(a) ? a : [...a];
  const B = Array.isArray(b) ? b : [...b];
  return hirschberg(A, B);
}

function hirschberg(A: string[], B: string[]): string[] {
  const m = A.length, n = B.length;
  if (m === 0) return [];
  if (n === 0) return [];
  if (m === 1) {
    return B.includes(A[0]) ? [A[0]] : [];
  }
  if (n === 1) {
    return A.includes(B[0]) ? [B[0]] : [];
  }

  const mid = Math.floor(m / 2);
  const scoreL = lastRow(A.slice(0, mid), B);
  const scoreR = lastRow(A.slice(mid).reverse(), B.slice().reverse());

  let maxScore = -1, split = 0;
  for (let k = 0; k <= n; k++) {
    const s = scoreL[k] + scoreR[n - k];
    if (s > maxScore) { maxScore = s; split = k; }
  }

  return [
    ...hirschberg(A.slice(0, mid), B.slice(0, split)),
    ...hirschberg(A.slice(mid), B.slice(split)),
  ];
}

/** Compute last row of LCS DP table using O(n) space. */
function lastRow(A: string[], B: string[]): number[] {
  const n = B.length;
  let prev = new Array(n + 1).fill(0);
  for (const a of A) {
    const curr = new Array(n + 1).fill(0);
    for (let j = 1; j <= n; j++) {
      curr[j] = a === B[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], curr[j - 1]);
    }
    prev = curr;
  }
  return prev;
}
