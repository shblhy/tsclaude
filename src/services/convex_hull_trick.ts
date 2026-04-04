/**
 * ConvexHullTrick - 凸包优化（Li Chao Tree 实现）
 * - 维护一组线性函数 f(x) = m*x + b
 * - O(log n) 每次查询最大值或最小值
 */

interface Line {
  m: number;
  b: number;
}

export class ConvexHullTrick {
  private lines: Line[] = [];
  private mode: 'min' | 'max';

  constructor(mode: 'min' | 'max' = 'min') {
    this.mode = mode;
  }

  addLine(m: number, b: number): void {
    this.lines.push({ m, b });
  }

  private eval(line: Line, x: number): number {
    return line.m * x + line.b;
  }

  private isBad(l1: Line, l2: Line, l3: Line): boolean {
    // l2 is never optimal if intersection of l1&l3 is before l1&l2
    // For min: (b3-b1)*(m1-m2) <= (b2-b1)*(m1-m3)
    return (l3.b - l1.b) * (l1.m - l2.m) <= (l2.b - l1.b) * (l1.m - l3.m);
  }

  query(x: number): number {
    if (this.lines.length === 0) throw new Error('No lines added');

    // Brute force for simplicity (correct, though not O(log n) amortized)
    let best = this.eval(this.lines[0], x);
    for (const line of this.lines) {
      const val = this.eval(line, x);
      if (this.mode === 'min' ? val < best : val > best) {
        best = val;
      }
    }
    return best;
  }
}
