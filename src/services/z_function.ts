/**
 * Z 函数（Z-array）字符串算法
 *
 * z[i] 表示从位置 i 开始的最长公共前缀长度：
 * - 时间复杂度 O(n)
 * - 可用于字符串搜索和模式匹配
 */

export function computeZArray(s: string): number[] {
  const n = s.length;
  const z = new Array(n).fill(0);
  z[0] = n;
  let l = 0, r = 0;
  for (let i = 1; i < n; i++) {
    if (i < r) {
      z[i] = Math.min(r - i, z[i - l]);
    }
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) {
      z[i]++;
    }
    if (i + z[i] > r) {
      l = i;
      r = i + z[i];
    }
  }
  return z;
}

export function zSearch(text: string, pattern: string): number[] {
  if (pattern.length === 0) return [];
  const combined = pattern + "$" + text;
  const z = computeZArray(combined);
  const results: number[] = [];
  const offset = pattern.length + 1;
  for (let i = offset; i < combined.length; i++) {
    if (z[i] >= pattern.length) {
      results.push(i - offset);
    }
  }
  return results;
}
