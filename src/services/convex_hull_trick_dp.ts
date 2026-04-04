/**
 * Convex Hull Trick (Li Chao Tree variant) for DP optimization.
 * Maintains a set of linear functions y = m*x + b and answers
 * min/max queries efficiently.
 */

interface Line {
  m: number;
  b: number;
}

function evaluate(line: Line, x: number): number {
  return line.m * x + line.b;
}

export class ConvexHullTrick {
  private lines: Line[];
  private mode: "min" | "max";

  constructor(mode: "min" | "max" = "min") {
    this.lines = [];
    this.mode = mode;
  }

  private isBad(l1: Line, l2: Line, l3: Line): boolean {
    // l2 is never optimal if intersection of l1,l3 is to the left of l1,l2
    if (this.mode === "min") {
      return (l3.b - l1.b) * (l1.m - l2.m) <= (l2.b - l1.b) * (l1.m - l3.m);
    } else {
      return (l3.b - l1.b) * (l1.m - l2.m) >= (l2.b - l1.b) * (l1.m - l3.m);
    }
  }

  addLine(m: number, b: number): void {
    const line: Line = { m, b };
    if (this.mode === "min") {
      // Keep upper convex hull (min queries)
      while (
        this.lines.length >= 2 &&
        this.isBad(
          this.lines[this.lines.length - 2],
          this.lines[this.lines.length - 1],
          line
        )
      ) {
        this.lines.pop();
      }
    } else {
      // Keep lower convex hull (max queries)
      while (
        this.lines.length >= 2 &&
        this.isBad(
          this.lines[this.lines.length - 2],
          this.lines[this.lines.length - 1],
          line
        )
      ) {
        this.lines.pop();
      }
    }
    // Handle duplicate slopes
    if (
      this.lines.length > 0 &&
      this.lines[this.lines.length - 1].m === m
    ) {
      const last = this.lines[this.lines.length - 1];
      if (this.mode === "min" ? b < last.b : b > last.b) {
        this.lines.pop();
      } else {
        return;
      }
    }
    this.lines.push(line);
  }

  query(x: number): number {
    if (this.lines.length === 0) throw new Error("No lines added");
    // Binary search for optimal line
    let lo = 0, hi = this.lines.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (
        this.mode === "min"
          ? evaluate(this.lines[mid], x) <= evaluate(this.lines[mid + 1], x)
          : evaluate(this.lines[mid], x) >= evaluate(this.lines[mid + 1], x)
      ) {
        hi = mid;
      } else {
        lo = mid + 1;
      }
    }
    return evaluate(this.lines[lo], x);
  }
}
