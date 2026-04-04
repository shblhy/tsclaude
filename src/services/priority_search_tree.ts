// Priority Search Tree
// Supports 3-sided range queries: find all points with x in [xLow, xHigh] and y >= yMin
// Build: O(n log n), Query: O(k + log n) where k is the number of output points

export interface Point2D {
  x: number;
  y: number;
}

interface PSTNode {
  point: Point2D;   // point with max y in this subtree
  xMedian: number;  // x-median for left/right split
  left: PSTNode | null;
  right: PSTNode | null;
}

export class PrioritySearchTree {
  private root: PSTNode | null;

  constructor(points: Point2D[]) {
    this.root = this.build([...points]);
  }

  // Build PST from sorted points
  private build(points: Point2D[]): PSTNode | null {
    if (points.length === 0) return null;

    // Sort by x
    points.sort((a, b) => a.x - b.x);

    // Find point with max y (it becomes the root of this subtree)
    let maxIdx = 0;
    for (let i = 1; i < points.length; i++) {
      if (points[i].y > points[maxIdx].y) maxIdx = i;
    }
    const maxPoint = points[maxIdx];
    const rest = points.filter((_, i) => i !== maxIdx);

    if (rest.length === 0) {
      return { point: maxPoint, xMedian: maxPoint.x, left: null, right: null };
    }

    // Median split
    const mid = Math.floor(rest.length / 2);
    const xMedian = rest[mid].x;
    const leftPts = rest.slice(0, mid);
    const rightPts = rest.slice(mid);

    return {
      point: maxPoint,
      xMedian,
      left: this.build(leftPts),
      right: this.build(rightPts),
    };
  }

  /**
   * Query: find all points with x in [xLow, xHigh] and y >= yMin
   */
  query(xLow: number, xHigh: number, yMin: number): Point2D[] {
    const result: Point2D[] = [];
    this.queryNode(this.root, xLow, xHigh, yMin, result);
    return result;
  }

  private queryNode(
    node: PSTNode | null,
    xLow: number,
    xHigh: number,
    yMin: number,
    result: Point2D[]
  ): void {
    if (!node) return;
    // If max y in subtree < yMin, prune
    if (node.point.y < yMin) return;
    // Check if this node's point is in range
    if (
      node.point.x >= xLow &&
      node.point.x <= xHigh &&
      node.point.y >= yMin
    ) {
      result.push(node.point);
    }
    // Recurse into children
    this.queryNode(node.left, xLow, xHigh, yMin, result);
    this.queryNode(node.right, xLow, xHigh, yMin, result);
  }
}
