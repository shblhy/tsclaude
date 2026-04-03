/**
 * KMPSearch - KMP 字符串匹配算法
 *
 * Knuth-Morris-Pratt 算法，O(n+m) 时间复杂度的字符串搜索。
 * 比暴力匹配更高效，适用于长文本中的模式搜索。
 */

/**
 * 构建 KMP 失败函数（部分匹配表）
 */
export function buildFailureFunction(pattern: string): number[] {
  const lps = new Array(pattern.length).fill(0);
  let len = 0;
  let i = 1;

  while (i < pattern.length) {
    if (pattern[i] === pattern[len]) {
      lps[i++] = ++len;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i++] = 0;
    }
  }
  return lps;
}

/**
 * KMP 搜索，返回所有匹配的起始索引
 */
export function kmpSearch(text: string, pattern: string): number[] {
  if (pattern.length === 0) return [];
  if (text.length < pattern.length) return [];

  const lps = buildFailureFunction(pattern);
  const matches: number[] = [];
  let i = 0; // text 索引
  let j = 0; // pattern 索引

  while (i < text.length) {
    if (text[i] === pattern[j]) {
      i++;
      j++;
    }

    if (j === pattern.length) {
      matches.push(i - j);
      j = lps[j - 1];
    } else if (i < text.length && text[i] !== pattern[j]) {
      if (j > 0) {
        j = lps[j - 1];
      } else {
        i++;
      }
    }
  }

  return matches;
}

/**
 * 检查 text 是否包含 pattern
 */
export function kmpContains(text: string, pattern: string): boolean {
  return kmpSearch(text, pattern).length > 0;
}

/**
 * 替换所有匹配（从右向左以保持索引正确）
 */
export function kmpReplace(text: string, pattern: string, replacement: string): string {
  const positions = kmpSearch(text, pattern).reverse();
  let result = text;
  for (const pos of positions) {
    result = result.slice(0, pos) + replacement + result.slice(pos + pattern.length);
  }
  return result;
}
