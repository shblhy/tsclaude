/**
 * Space-optimized LCS using O(min(m,n)) space for length computation
 * and Hirschberg's algorithm for reconstruction
 */

export function lcsLength(s: string, t: string): number {
  const m = s.length;
  const n = t.length;
  if (m === 0 || n === 0) return 0;

  // Use two rows to save space
  let prev = new Array(n + 1).fill(0);
  let curr = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s[i - 1] === t[j - 1]) {
        curr[j] = prev[j - 1] + 1;
      } else {
        curr[j] = Math.max(prev[j], curr[j - 1]);
      }
    }
    [prev, curr] = [curr, prev];
    curr.fill(0);
  }

  return prev[n];
}

function lcsLengthRow(s: string, t: string): number[] {
  const m = s.length;
  const n = t.length;
  let prev = new Array(n + 1).fill(0);
  let curr = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s[i - 1] === t[j - 1]) {
        curr[j] = prev[j - 1] + 1;
      } else {
        curr[j] = Math.max(prev[j], curr[j - 1]);
      }
    }
    [prev, curr] = [curr, prev];
    curr.fill(0);
  }

  return prev;
}

/**
 * Hirschberg's algorithm for O(m*n) time, O(min(m,n)) space LCS reconstruction
 */
export function lcsSpaceOptimized(s: string, t: string): string {
  const m = s.length;
  const n = t.length;

  if (m === 0 || n === 0) return '';
  if (m === 1) {
    return t.includes(s[0]) ? s[0] : '';
  }
  if (n === 1) {
    return s.includes(t[0]) ? t[0] : '';
  }

  const mid = Math.floor(m / 2);
  const sTop = s.slice(0, mid);
  const sBot = s.slice(mid).split('').reverse().join('');
  const tRev = t.split('').reverse().join('');

  const rowTop = lcsLengthRow(sTop, t);
  const rowBot = lcsLengthRow(sBot, tRev);

  // Find optimal split point in t
  let maxLen = -1;
  let splitJ = 0;
  for (let j = 0; j <= n; j++) {
    const total = rowTop[j] + rowBot[n - j];
    if (total > maxLen) {
      maxLen = total;
      splitJ = j;
    }
  }

  const left = lcsSpaceOptimized(sTop, t.slice(0, splitJ));
  const right = lcsSpaceOptimized(s.slice(mid), t.slice(splitJ));

  return left + right;
}
