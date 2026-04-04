/**
 * LyndonFactorization Lyndon分解
 * - 将字符串分解为字典序最小的Lyndon词
 * - Duval算法，O(n)时间和O(1)空间
 */

export function lyndonFactorization(s: string): string[] {
  const result: string[] = [];
  let i = 0;
  const n = s.length;
  while (i < n) {
    let j = i, k = i + 1;
    while (k < n && s[j] <= s[k]) {
      if (s[j] < s[k]) j = i;
      else j++;
      k++;
    }
    const len = k - j;
    while (i <= j) {
      result.push(s.slice(i, i + len));
      i += len;
    }
  }
  return result;
}

export function isLyndonWord(s: string): boolean {
  if (s.length === 0) return false;
  for (let i = 1; i < s.length; i++) {
    const rotated = s.slice(i) + s.slice(0, i);
    if (rotated <= s) return false;
  }
  return true;
}
