// Longest Common Extension (LCE): given string s, answer query(i,j) = 
// length of longest common prefix of s[i..] and s[j..]
// Uses suffix array + LCP array + sparse table RMQ for O(n log n) build, O(1) query

function buildSuffixArray(s: string): number[] {
  const n = s.length;
  if (n === 0) return [];
  // Simple O(n log^2 n) suffix array
  let sa = Array.from({ length: n }, (_, i) => i);
  let rank = Array.from(s, c => c.charCodeAt(0));
  let tmp = new Array(n);
  for (let gap = 1; gap < n; gap *= 2) {
    const r = rank;
    const g = gap;
    sa.sort((a, b) => {
      if (r[a] !== r[b]) return r[a] - r[b];
      const ra = a + g < n ? r[a + g] : -1;
      const rb = b + g < n ? r[b + g] : -1;
      return ra - rb;
    });
    tmp[sa[0]] = 0;
    for (let i = 1; i < n; i++) {
      const prev = sa[i - 1], cur = sa[i];
      const samePrimary = r[prev] === r[cur];
      const prevSec = prev + g < n ? r[prev + g] : -1;
      const curSec = cur + g < n ? r[cur + g] : -1;
      tmp[cur] = tmp[prev] + (samePrimary && prevSec === curSec ? 0 : 1);
    }
    rank = [...tmp];
  }
  return sa;
}

function buildLCP(s: string, sa: number[]): number[] {
  const n = s.length;
  const rank = new Array(n);
  for (let i = 0; i < n; i++) rank[sa[i]] = i;
  const lcp = new Array(n).fill(0);
  let h = 0;
  for (let i = 0; i < n; i++) {
    if (rank[i] > 0) {
      const j = sa[rank[i] - 1];
      while (i + h < n && j + h < n && s[i + h] === s[j + h]) h++;
      lcp[rank[i]] = h;
      if (h > 0) h--;
    }
  }
  return lcp;
}

// Sparse table for range minimum query
class SparseTable {
  private table: number[][];
  private log: number[];
  private n: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    const LOG = Math.max(1, Math.ceil(Math.log2(this.n + 1)));
    this.table = Array.from({ length: LOG + 1 }, () => new Array(this.n).fill(0));
    this.log = new Array(this.n + 1).fill(0);
    for (let i = 2; i <= this.n; i++) this.log[i] = this.log[i >> 1] + 1;
    this.table[0] = [...arr];
    for (let j = 1; j <= LOG; j++) {
      for (let i = 0; i + (1 << j) <= this.n; i++) {
        this.table[j][i] = Math.min(this.table[j-1][i], this.table[j-1][i + (1 << (j-1))]);
      }
    }
  }

  query(l: number, r: number): number {
    if (l > r) return Infinity;
    const k = this.log[r - l + 1];
    return Math.min(this.table[k][l], this.table[k][r - (1 << k) + 1]);
  }
}

export class LCEQuery {
  private sa: number[];
  private rank: number[];
  private rmq: SparseTable;
  private s: string;
  private n: number;

  constructor(s: string) {
    this.s = s;
    this.n = s.length;
    this.sa = buildSuffixArray(s);
    const lcp = buildLCP(s, this.sa);
    this.rmq = new SparseTable(lcp);
    this.rank = new Array(this.n);
    for (let i = 0; i < this.n; i++) this.rank[this.sa[i]] = i;
  }

  query(i: number, j: number): number {
    if (i === j) return this.n - i;
    let ri = this.rank[i], rj = this.rank[j];
    if (ri > rj) [ri, rj] = [rj, ri];
    return this.rmq.query(ri + 1, rj);
  }
}
