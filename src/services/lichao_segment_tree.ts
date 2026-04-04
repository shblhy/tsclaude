// Li Chao Segment Tree
// Efficiently maintains a set of lines and answers min/max line value queries
// O(log n) per add line and query, where n is the range size

interface Line {
  m: number; // slope
  b: number; // intercept: y = m*x + b
}

interface LCNode {
  line: Line | null;
}

function eval_(line: Line, x: number): number {
  return line.m * x + line.b;
}

export class LiChaoSegmentTree {
  private lo: number;
  private hi: number;
  private nodes: (Line | null)[];
  private size: number;

  constructor(lo: number, hi: number) {
    this.lo = lo;
    this.hi = hi;
    // Tree size based on range
    this.size = 4 * (hi - lo + 2);
    this.nodes = new Array(this.size).fill(null);
  }

  private add(node: number, l: number, r: number, line: Line): void {
    const mid = Math.floor((l + r) / 2);
    const cur = this.nodes[node];

    if (cur === null) {
      this.nodes[node] = line;
      return;
    }

    let leftBetter = eval_(line, l) < eval_(cur, l);
    let midBetter = eval_(line, mid) < eval_(cur, mid);

    if (midBetter) {
      this.nodes[node] = line;
      line = cur; // swap
      leftBetter = !leftBetter;
    }

    if (l === r) return;

    if (leftBetter) {
      this.add(2 * node, l, mid, line);
    } else {
      this.add(2 * node + 1, mid + 1, r, line);
    }
  }

  private query(node: number, l: number, r: number, x: number): number {
    let res = this.nodes[node] !== null ? eval_(this.nodes[node]!, x) : Infinity;
    if (l === r) return res;
    const mid = Math.floor((l + r) / 2);
    if (x <= mid) {
      return Math.min(res, this.query(2 * node, l, mid, x));
    } else {
      return Math.min(res, this.query(2 * node + 1, mid + 1, r, x));
    }
  }

  addLine(slope: number, intercept: number): void {
    this.add(1, this.lo, this.hi, { m: slope, b: intercept });
  }

  queryMin(x: number): number {
    return this.query(1, this.lo, this.hi, x);
  }
}
