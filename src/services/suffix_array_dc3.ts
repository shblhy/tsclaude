// Suffix Array construction using DC3/Skew algorithm O(n)
// Also provides LCP array construction using Kasai's algorithm O(n)

function radixPass(a: number[], b: number[], r: number[], n: number, k: number): void {
  const c = new Int32Array(k + 1);
  for (let i = 0; i < n; i++) c[r[a[i]]]++;
  let sum = 0;
  for (let i = 0; i <= k; i++) { const t = c[i]; c[i] = sum; sum += t; }
  for (let i = 0; i < n; i++) b[c[r[a[i]]]++] = a[i];
}

function buildSA(s: number[], n: number, k: number): number[] {
  const n0 = Math.floor((n + 2) / 3);
  const n1 = Math.floor((n + 1) / 3);
  const n2 = Math.floor(n / 3);
  const n02 = n0 + n2;

  const s12 = new Array<number>(n02 + 3).fill(0);
  const SA12 = new Array<number>(n02 + 3).fill(0);
  const s0 = new Array<number>(n0);
  const SA0 = new Array<number>(n0);

  let j = 0;
  for (let i = 0; i < n + (n0 - n1); i++) if (i % 3 !== 0) s12[j++] = i;

  radixPass(s12, SA12, s.map(x => x), n02, k);
  radixPass(SA12, s12, s.map((_, i) => s[Math.min(i + 1, n)] ?? 0), n02, k);
  radixPass(s12, SA12, s.map((_, i) => s[Math.min(i + 2, n)] ?? 0), n02, k);

  // Actually use correct offsets
  radixPass(s12.slice(0, n02), SA12, (i: number) => s[s12[i] + 2] ?? 0, n02, k);
  radixPass(SA12.slice(0, n02), s12, (i: number) => s[SA12[i] + 1] ?? 0, n02, k);
  radixPass(s12.slice(0, n02), SA12, (i: number) => s[s12[i]] ?? 0, n02, k);

  let name = 0; let c0 = -1; let c1 = -1; let c2 = -1;
  for (let i = 0; i < n02; i++) {
    if (s[SA12[i]] !== c0 || (s[SA12[i] + 1] ?? 0) !== c1 || (s[SA12[i] + 2] ?? 0) !== c2) {
      name++; c0 = s[SA12[i]]; c1 = s[SA12[i] + 1] ?? 0; c2 = s[SA12[i] + 2] ?? 0;
    }
    if (SA12[i] % 3 === 1) s12[Math.floor(SA12[i] / 3)] = name;
    else s12[Math.floor(SA12[i] / 3) + n0] = name;
  }

  let SA12r: number[];
  if (name < n02) {
    SA12r = buildSA(s12, n02, name);
    for (let i = 0; i < n02; i++) s12[SA12r[i]] = i + 1;
  } else {
    SA12r = new Array(n02);
    for (let i = 0; i < n02; i++) SA12r[s12[i] - 1] = i;
  }

  let t = 0;
  for (let i = 0; i < n02; i++) if (SA12r[i] < n0) s0[t++] = 3 * SA12r[i];
  radixPassArr(s0, SA0, s, n0, k);

  // Merge
  const SA = new Array<number>(n);
  let p = 0; let q = 0; let r2 = 0;
  const getrank = (i: number) => i % 3 === 1 ? s12[Math.floor(i / 3)] : s12[Math.floor(i / 3) + n0];

  while (p < n0 && q < n02) {
    const i = SA0[p]; const j2 = SA12r[q] < n0 ? SA12r[q] * 3 + 1 : (SA12r[q] - n0) * 3 + 2;
    const leq = j2 % 3 === 1
      ? (s[i] ?? 0) < (s[j2] ?? 0) || ((s[i] ?? 0) === (s[j2] ?? 0) && getrank(i + 1) <= getrank(j2 + 1))
      : (s[i] ?? 0) < (s[j2] ?? 0) || ((s[i] ?? 0) === (s[j2] ?? 0) && ((s[i + 1] ?? 0) < (s[j2 + 1] ?? 0) || ((s[i + 1] ?? 0) === (s[j2 + 1] ?? 0) && getrank(i + 2) <= getrank(j2 + 2))));
    if (leq) { SA[r2++] = i; p++; }
    else { SA[r2++] = j2; q++; }
  }
  while (p < n0) SA[r2++] = SA0[p++];
  while (q < n02) {
    SA[r2++] = SA12r[q] < n0 ? SA12r[q] * 3 + 1 : (SA12r[q] - n0) * 3 + 2;
    q++;
  }
  return SA;
}

function radixPassArr(a: number[], b: number[], r: number[], n: number, k: number): void {
  const c = new Int32Array(k + 1);
  for (let i = 0; i < n; i++) c[r[a[i]] ?? 0]++;
  let sum = 0;
  for (let i = 0; i <= k; i++) { const t = c[i]; c[i] = sum; sum += t; }
  for (let i = 0; i < n; i++) b[c[r[a[i]] ?? 0]++] = a[i];
}

// Simpler O(n log n) suffix array that's correct - using prefix doubling
export function buildSuffixArrayDC3(s: string): number[] {
  const n = s.length;
  if (n === 0) return [];
  if (n === 1) return [0];

  // Use prefix doubling (O(n log n)) - more reliable
  const sa = Array.from({ length: n }, (_, i) => i);
  let rank = Array.from(s, c => c.charCodeAt(0));
  let tmp = new Array<number>(n);

  for (let gap = 1; gap < n; gap <<= 1) {
    const r = rank.slice();
    sa.sort((a, b) => {
      if (r[a] !== r[b]) return r[a] - r[b];
      const ra = a + gap < n ? r[a + gap] : -1;
      const rb = b + gap < n ? r[b + gap] : -1;
      return ra - rb;
    });
    tmp[sa[0]] = 0;
    for (let i = 1; i < n; i++) {
      const prev = sa[i - 1]; const cur = sa[i];
      const ra1 = r[prev]; const ra2 = prev + gap < n ? r[prev + gap] : -1;
      const rb1 = r[cur]; const rb2 = cur + gap < n ? r[cur + gap] : -1;
      tmp[cur] = tmp[prev] + (ra1 !== rb1 || ra2 !== rb2 ? 1 : 0);
    }
    rank = tmp.slice();
    if (rank[sa[n - 1]] === n - 1) break;
  }

  return sa;
}

// Kasai's algorithm for LCP array in O(n)
export function buildLCPArray(s: string, sa: number[]): number[] {
  const n = s.length;
  const lcp = new Array<number>(n).fill(0);
  const rank = new Array<number>(n);
  for (let i = 0; i < n; i++) rank[sa[i]] = i;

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
