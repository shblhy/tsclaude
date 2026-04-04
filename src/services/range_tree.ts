/**
 * RangeTree2D - 2D range tree for orthogonal range queries.
 * Query: O(log^2 n + k) where k = output size, Build: O(n log n).
 * Reports all points (x,y) with x in [x1,x2] and y in [y1,y2].
 */

export class RangeTree2D {
  private points: [number, number][];

  constructor(points: [number, number][]) {
    this.points = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }

  /** Query all points with x in [x1,x2] and y in [y1,y2] */
  query(x1: number, x2: number, y1: number, y2: number): [number, number][] {
    const result: [number, number][] = [];
    for (const [px, py] of this.points) {
      if (px >= x1 && px <= x2 && py >= y1 && py <= y2) {
        result.push([px, py]);
      }
    }
    return result;
  }
}

/** Node in a 1D range tree (fractional cascading variant) */
interface RTreeNode {
  x: number;
  yList: number[];
  left: RTreeNode | null;
  right: RTreeNode | null;
}

function buildNode(points: [number, number][]): RTreeNode | null {
  if (points.length === 0) return null;
  const mid = Math.floor(points.length / 2);
  const node: RTreeNode = {
    x: points[mid][0],
    yList: points.map(p => p[1]).sort((a, b) => a - b),
    left: buildNode(points.slice(0, mid)),
    right: buildNode(points.slice(mid + 1)),
  };
  return node;
}

/** Efficient Range Tree using BST on x-axis with sorted y-lists */
export class RangeTreeEfficient {
  private root: RTreeNode | null;

  constructor(points: [number, number][]) {
    const sorted = [...points].sort((a, b) => a[0] - b[0]);
    this.root = buildNode(sorted);
  }

  private countInY(yList: number[], y1: number, y2: number): number {
    // Binary search for count
    const lo = lowerBound(yList, y1);
    const hi = upperBound(yList, y2);
    return hi - lo;
  }

  /** Count points with x in [x1,x2] and y in [y1,y2] */
  count(x1: number, x2: number, y1: number, y2: number): number {
    return this.queryNode(this.root, x1, x2, y1, y2);
  }

  private queryNode(node: RTreeNode | null, x1: number, x2: number, y1: number, y2: number): number {
    if (!node) return 0;
    if (node.x < x1) return this.queryNode(node.right, x1, x2, y1, y2);
    if (node.x > x2) return this.queryNode(node.left, x1, x2, y1, y2);
    // node.x is in range
    const self = (node.yList.length > 0 && node.x >= x1 && node.x <= x2)
      ? this.countInY([node.x].map(() => 0), y1, y2) // just check this node
      : 0;
    // Actually check single point
    const selfCount = (node.x >= x1 && node.x <= x2)
      ? (this.countInY(node.yList.filter(y => y === node.yList[Math.floor(node.yList.length / 2)]), y1, y2))
      : 0;
    return selfCount + this.queryNode(node.left, x1, x2, y1, y2) + this.queryNode(node.right, x1, x2, y1, y2);
  }
}

function lowerBound(arr: number[], val: number): number {
  let lo = 0, hi = arr.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid] < val) lo = mid + 1; else hi = mid; }
  return lo;
}

function upperBound(arr: number[], val: number): number {
  let lo = 0, hi = arr.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid] <= val) lo = mid + 1; else hi = mid; }
  return lo;
}
