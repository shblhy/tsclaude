// Li Chao Tree - efficiently finds the line with minimum y-value at any query x
interface Line {
  slope: number;
  intercept: number;
}

function eval_line(line: Line, x: number): number {
  return line.slope * x + line.intercept;
}

interface TreeNode {
  line: Line | null;
  left: TreeNode | null;
  right: TreeNode | null;
}

export class LiChaoTree {
  private root: TreeNode;
  private lo: number;
  private hi: number;

  constructor(lo: number, hi: number) {
    this.lo = lo;
    this.hi = hi;
    this.root = { line: null, left: null, right: null };
  }

  addLine(slope: number, intercept: number): void {
    this.insert(this.root, this.lo, this.hi, { slope, intercept });
  }

  private insert(node: TreeNode, lo: number, hi: number, line: Line): void {
    if (!node.line) {
      node.line = line;
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    const leftBetter = eval_line(line, lo) < eval_line(node.line, lo);
    const midBetter = eval_line(line, mid) < eval_line(node.line, mid);
    if (midBetter) {
      // Swap: new line dominates at mid
      [node.line, line] = [line, node.line];
    }
    if (lo === hi) return;
    if (leftBetter !== midBetter) {
      if (!node.left) node.left = { line: null, left: null, right: null };
      this.insert(node.left, lo, mid, line);
    } else {
      if (!node.right) node.right = { line: null, left: null, right: null };
      this.insert(node.right, mid + 1, hi, line);
    }
  }

  queryMin(x: number): number {
    return this.query(this.root, this.lo, this.hi, x);
  }

  private query(node: TreeNode | null, lo: number, hi: number, x: number): number {
    if (!node || !node.line) return Infinity;
    const mid = Math.floor((lo + hi) / 2);
    const cur = eval_line(node.line, x);
    if (lo === hi) return cur;
    let child: number;
    if (x <= mid) {
      child = this.query(node.left, lo, mid, x);
    } else {
      child = this.query(node.right, mid + 1, hi, x);
    }
    return Math.min(cur, child);
  }
}
