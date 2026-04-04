/**
 * SuffixArray - 后缀数组
 *
 * 支持：
 * - O(n log² n) 构建后缀数组
 * - O(n) 构建 LCP 数组（Kasai 算法）
 * - O(m log n) 模式匹配（二分搜索）
 */

export class SuffixArray {
  private text: string;
  private sa: number[];
  private lcp: number[];

  constructor(text: string) {
    this.text = text;
    this.sa = this.buildSA(text);
    this.lcp = this.buildLCP(text, this.sa);
  }

  private buildSA(s: string): number[] {
    const n = s.length;
    if (n === 0) return [];
    // O(n log^2 n) construction
    const indices = Array.from({ length: n }, (_, i) => i);
    let rank = Array.from(s, c => c.charCodeAt(0));
    let tmp = new Array<number>(n);

    for (let gap = 1; gap < n; gap *= 2) {
      const r = rank;
      const g = gap;
      indices.sort((a, b) => {
        if (r[a] !== r[b]) return r[a] - r[b];
        const ra2 = a + g < n ? r[a + g] : -1;
        const rb2 = b + g < n ? r[b + g] : -1;
        return ra2 - rb2;
      });
      tmp[indices[0]] = 0;
      for (let i = 1; i < n; i++) {
        const prev = indices[i - 1];
        const curr = indices[i];
        const same = r[prev] === r[curr] &&
          (prev + g < n ? r[prev + g] : -1) === (curr + g < n ? r[curr + g] : -1);
        tmp[curr] = tmp[prev] + (same ? 0 : 1);
      }
      rank = tmp.slice();
      if (rank[indices[n - 1]] === n - 1) break;
    }
    return indices;
  }

  private buildLCP(s: string, sa: number[]): number[] {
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

  getSuffixArray(): number[] {
    return [...this.sa];
  }

  getLCP(): number[] {
    return [...this.lcp];
  }

  /** 搜索模式，返回所有出现位置（无序） */
  search(pattern: string): number[] {
    const s = this.text;
    const sa = this.sa;
    const m = pattern.length;
    const n = s.length;

    // Binary search for leftmost occurrence
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (s.slice(sa[mid], sa[mid] + m) < pattern) lo = mid + 1;
      else hi = mid;
    }
    const left = lo;

    // Binary search for rightmost occurrence
    hi = n;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (s.slice(sa[mid], sa[mid] + m) <= pattern &&
          s.slice(sa[mid], sa[mid] + m).startsWith(pattern)
            ? s.slice(sa[mid], sa[mid] + m) <= pattern
            : s.slice(sa[mid], sa[mid] + m) < pattern) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }

    // Find exact range
    let right = left;
    while (right < n && s.startsWith && s.slice(sa[right], sa[right] + m) === pattern) right++;
    // Use simple linear scan from left
    right = left;
    while (right < n && s.slice(sa[right], sa[right] + m) === pattern) right++;

    return sa.slice(left, right);
  }
}
