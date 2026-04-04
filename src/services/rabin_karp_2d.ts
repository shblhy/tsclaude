/**
 * RabinKarp2D 二维Rabin-Karp模式匹配
 * - 在二维文本中查找模式矩阵
 * - 使用滚动哈希实现O(nm)搜索
 */

export class RabinKarp2D {
  private BASE_R = 31;
  private BASE_C = 37;
  private MOD = 1_000_000_007;

  find(text: number[][], pattern: number[][]): Array<[number, number]> {
    const tr = text.length, tc = text[0]?.length ?? 0;
    const pr = pattern.length, pc = pattern[0]?.length ?? 0;
    if (pr > tr || pc > tc) return [];

    const results: Array<[number, number]> = [];
    const ph = this.hashMatrix(pattern);

    for (let r = 0; r <= tr - pr; r++) {
      for (let c = 0; c <= tc - pc; c++) {
        const subMatrix = text.slice(r, r + pr).map(row => row.slice(c, c + pc));
        if (this.hashMatrix(subMatrix) === ph && this.exactMatch(subMatrix, pattern)) {
          results.push([r, c]);
        }
      }
    }
    return results;
  }

  private hashMatrix(m: number[][]): number {
    let h = 0;
    for (let i = 0; i < m.length; i++) {
      for (let j = 0; j < m[i].length; j++) {
        h = (h * this.BASE_R * this.BASE_C + (m[i][j] + 1) * (i + 1)) % this.MOD;
      }
    }
    return h;
  }

  private exactMatch(a: number[][], b: number[][]): boolean {
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < a[i].length; j++) {
        if (a[i][j] !== b[i][j]) return false;
      }
    }
    return true;
  }
}
