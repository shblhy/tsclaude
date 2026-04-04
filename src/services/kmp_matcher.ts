/**
 * KMPMatcher - KMP 字符串匹配算法
 *
 * 基于 Knuth-Morris-Pratt 算法的高效字符串查找：
 * - 预处理失败函数（前缀函数）
 * - 时间复杂度 O(n + m)
 */

export class KMPMatcher {
  private readonly text: string;

  constructor(text: string) {
    this.text = text;
  }

  private buildFailure(pattern: string): number[] {
    const failure = new Array(pattern.length).fill(0);
    let j = 0;
    for (let i = 1; i < pattern.length; i++) {
      while (j > 0 && pattern[i] !== pattern[j]) {
        j = failure[j - 1];
      }
      if (pattern[i] === pattern[j]) j++;
      failure[i] = j;
    }
    return failure;
  }

  findAll(pattern: string): number[] {
    if (pattern.length === 0) return [];
    const results: number[] = [];
    const failure = this.buildFailure(pattern);
    let j = 0;
    for (let i = 0; i < this.text.length; i++) {
      while (j > 0 && this.text[i] !== pattern[j]) {
        j = failure[j - 1];
      }
      if (this.text[i] === pattern[j]) j++;
      if (j === pattern.length) {
        results.push(i - pattern.length + 1);
        j = failure[j - 1];
      }
    }
    return results;
  }

  findFirst(pattern: string): number {
    const all = this.findAll(pattern);
    return all.length > 0 ? all[0] : -1;
  }

  contains(pattern: string): boolean {
    return this.findFirst(pattern) !== -1;
  }
}
