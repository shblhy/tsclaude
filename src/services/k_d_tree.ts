/**
 * KD-Tree - a space-partitioning data structure for organizing points
 * in k-dimensional space, supporting efficient nearest neighbor searches.
 */

export interface KDNode {
  point: number[];
  left: KDNode | null;
  right: KDNode | null;
  axis: number;
}

export class KDTree {
  root: KDNode | null;
  private k: number;

  constructor(points: number[][], k: number) {
    this.k = k;
    this.root = this.build(points.map(p => [...p]), 0);
  }

  private build(points: number[][], depth: number): KDNode | null {
    if (points.length === 0) return null;
    const axis = depth % this.k;
    points.sort((a, b) => a[axis] - b[axis]);
    const mid = Math.floor(points.length / 2);
    return {
      point: points[mid],
      axis,
      left: this.build(points.slice(0, mid), depth + 1),
      right: this.build(points.slice(mid + 1), depth + 1),
    };
  }

  private distSq(a: number[], b: number[]): number {
    let d = 0;
    for (let i = 0; i < this.k; i++) d += (a[i] - b[i]) ** 2;
    return d;
  }

  nearestNeighbor(query: number[]): number[] {
    let best: number[] = [];
    let bestDist = Infinity;

    const search = (node: KDNode | null): void => {
      if (!node) return;
      const d = this.distSq(query, node.point);
      if (d < bestDist) {
        bestDist = d;
        best = node.point;
      }
      const axis = node.axis;
      const diff = query[axis] - node.point[axis];
      const near = diff <= 0 ? node.left : node.right;
      const far = diff <= 0 ? node.right : node.left;
      search(near);
      if (diff * diff < bestDist) search(far);
    };

    search(this.root);
    return best;
  }

  rangeSearch(center: number[], radius: number): number[][] {
    const result: number[][] = [];
    const r2 = radius * radius;

    const search = (node: KDNode | null): void => {
      if (!node) return;
      if (this.distSq(center, node.point) <= r2) result.push(node.point);
      const axis = node.axis;
      const diff = center[axis] - node.point[axis];
      if (diff - radius <= 0) search(node.left);
      if (diff + radius >= 0) search(node.right);
    };

    search(this.root);
    return result;
  }
}
