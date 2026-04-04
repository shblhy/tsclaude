// Convex Hull Trick: O(n log n) optimization for DP with linear cost functions
// Maintains lower envelope of lines y = mx + b to answer min queries

interface Line {
  m: number; // slope
  b: number; // intercept
}

function eval_(line: Line, x: number): number {
  return line.m * x + line.b;
}

function bad(l1: Line, l2: Line, l3: Line): boolean {
  // l2 is never minimum if intersection(l1,l3) <= intersection(l1,l2)
  return (l3.b - l1.b) * (l1.m - l2.m) <= (l2.b - l1.b) * (l1.m - l3.m);
}

export class ConvexHullTrick {
  private hull: Line[] = [];
  private ptr = 0;

  addLine(m: number, b: number): void {
    const line: Line = { m, b };
    while (this.hull.length >= 2) {
      const n = this.hull.length;
      if (bad(this.hull[n - 2], this.hull[n - 1], line)) {
        this.hull.pop();
      } else {
        break;
      }
    }
    this.hull.push(line);
    if (this.ptr >= this.hull.length) this.ptr = this.hull.length - 1;
  }

  query(x: number): number {
    if (this.hull.length === 0) return Infinity;
    // Binary search for minimum
    let lo = 0, hi = this.hull.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (eval_(this.hull[mid], x) <= eval_(this.hull[mid + 1], x)) {
        hi = mid;
      } else {
        lo = mid + 1;
      }
    }
    return eval_(this.hull[lo], x);
  }
}
