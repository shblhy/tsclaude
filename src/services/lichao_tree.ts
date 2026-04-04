/**
 * Li Chao Tree - a segment tree for dynamic line/segment insertion
 * that answers minimum value queries at given x coordinates.
 * Supports both infinite lines and line segments.
 */

interface Line {
  m: number;
  b: number;
  lo: number;
  hi: number;
}

interface LCNode {
  line: Line | null;
  left: LCNode | null;
  right: LCNode | null;
}

function eval_(line: Line | null, x: number): number {
  if (!line) return Infinity;
  if (x < line.lo || x > line.hi) return Infinity;
  return line.m * x + line.b;
}

export class LiChaoTree {
  private root: LCNode | null = null;
  private lo: number;
  private hi: number;

  constructor(lo: number, hi: number) {
    this.lo = lo;
    this.hi = hi;
  }

  addLine(m: number, b: number): void {
    this.addSegment(m, b, this.lo, this.hi);
  }

  addSegment(m: number, b: number, segLo: number, segHi: number): void {
    const line: Line = { m, b, lo: segLo, hi: segHi };
    this.root = this.insert(this.root, this.lo, this.hi, line);
  }

  private insert(node: LCNode | null, lo: number, hi: number, line: Line): LCNode {
    if (!node) node = { line: null, left: null, right: null };
    const mid = (lo + hi) >> 1;

    const leftBetter = eval_(line, lo) < eval_(node.line, lo);
    const midBetter = eval_(line, mid) < eval_(node.line, mid);

    if (midBetter) {
      [node.line, line] = [line, node.line!];
    }

    if (lo === hi) return node;

    if (eval_(line, lo) < eval_(node.line, lo)) {
      node.left = this.insert(node.left, lo, mid, line);
    } else if (eval_(line, hi) < eval_(node.line, hi)) {
      node.right = this.insert(node.right, mid + 1, hi, line);
    } else {
      // Check both sides if segment doesn't cover full range
      const segLo = line?.lo ?? lo;
      const segHi = line?.hi ?? hi;
      if (segLo <= mid && eval_(line, segLo) < Infinity) {
        node.left = this.insert(node.left, lo, mid, line);
      }
      if (segHi > mid && eval_(line, segHi) < Infinity) {
        node.right = this.insert(node.right, mid + 1, hi, line);
      }
    }

    return node;
  }

  query(x: number): number {
    return this.queryNode(this.root, this.lo, this.hi, x);
  }

  private queryNode(node: LCNode | null, lo: number, hi: number, x: number): number {
    if (!node) return Infinity;
    const mid = (lo + hi) >> 1;
    let res = eval_(node.line, x);
    if (x <= mid) {
      res = Math.min(res, this.queryNode(node.left, lo, mid, x));
    } else {
      res = Math.min(res, this.queryNode(node.right, mid + 1, hi, x));
    }
    return res;
  }
}
