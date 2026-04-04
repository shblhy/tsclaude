/**
 * 后缀数组（Suffix Array）
 * - buildSuffixArray: O(n log^2 n) 构建后缀数组
 * - lcpArray: 计算相邻后缀的最长公共前缀
 * - suffixSearch: 二分搜索模式串
 */

export function buildSuffixArray(s: string): number[] {
  const n = s.length;
  const suffixes = Array.from({ length: n }, (_, i) => i);
  suffixes.sort((a, b) => {
    const sa = s.slice(a);
    const sb = s.slice(b);
    return sa < sb ? -1 : sa > sb ? 1 : 0;
  });
  return suffixes;
}

export function lcpArray(s: string, sa: number[]): number[] {
  const n = sa.length;
  const lcp = new Array(n).fill(0);
  for (let i = 1; i < n; i++) {
    let k = 0;
    while (
      sa[i] + k < n &&
      sa[i - 1] + k < n &&
      s[sa[i] + k] === s[sa[i - 1] + k]
    ) {
      k++;
    }
    lcp[i] = k;
  }
  return lcp;
}

export function suffixSearch(s: string, pattern: string): number[] {
  const sa = buildSuffixArray(s);
  const n = sa.length;
  const m = pattern.length;
  const results: number[] = [];

  // 二分找左边界
  let lo = 0, hi = n - 1, left = n;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (s.slice(sa[mid], sa[mid] + m) >= pattern) {
      if (s.slice(sa[mid], sa[mid] + m) === pattern) left = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }

  // 二分找右边界
  lo = 0; hi = n - 1;
  let right = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (s.slice(sa[mid], sa[mid] + m) === pattern) {
      right = mid;
      lo = mid + 1;
    } else if (s.slice(sa[mid], sa[mid] + m) < pattern) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  for (let i = left; i <= right; i++) {
    results.push(sa[i]);
  }
  return results.sort((a, b) => a - b);
}
